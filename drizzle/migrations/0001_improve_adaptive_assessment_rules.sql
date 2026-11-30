WITH ranked AS (
  SELECT id, row_number() OVER (PARTITION BY subject_id, topic ORDER BY prompt) AS position
  FROM public.questions
)
UPDATE public.questions AS q
SET kind = 'application', difficulty = 'application'
FROM ranked
WHERE q.id = ranked.id AND ranked.position = 3 AND q.kind <> 'short';

INSERT INTO public.questions(subject_id,topic,prompt,options,kind,difficulty,answer,explanation,is_demo)
SELECT id,'Biology','Explain why a healthy habitat is important for the organisms living there.','{}','short','application','','A strong answer connects food, shelter, reproduction, and biodiversity.',true
FROM public.subjects WHERE name='Science' AND NOT EXISTS (SELECT 1 FROM public.questions WHERE topic='Biology' AND kind='short');

INSERT INTO public.questions(subject_id,topic,prompt,options,kind,difficulty,answer,explanation,is_demo)
SELECT id,'Grammar','Rewrite a sentence of your choice in the past tense and explain what changed.','{}','short','application','','Teacher reviews the verb form, sentence meaning, and explanation.',true
FROM public.subjects WHERE name='English' AND NOT EXISTS (SELECT 1 FROM public.questions WHERE topic='Grammar' AND kind='short');

CREATE OR REPLACE FUNCTION public.submit_assessment(aid uuid, answers jsonb) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE
  a public.assessments;
  rid uuid;
  earned int;
  qty int;
  ts jsonb;
BEGIN
  SELECT * INTO a FROM public.assessments WHERE id=aid FOR UPDATE;
  IF NOT FOUND OR a.student_id<>auth.uid() OR a.status<>'approved' THEN
    RAISE EXCEPTION 'Assessment unavailable or already submitted';
  END IF;

  SELECT
    count(*) FILTER(WHERE kind<>'short' AND answers->>id::text=answer),
    count(*) FILTER(WHERE kind<>'short')
  INTO earned,qty
  FROM public.questions
  WHERE id=ANY(a.question_ids);

  SELECT jsonb_object_agg(
    topic,
    jsonb_build_object(
      'score',correct,
      'total',total,
      'percentage',coalesce(round(100.0*correct/nullif(total,0)),0),
      'pending',pending
    )
  ) INTO ts
  FROM (
    SELECT
      topic,
      count(*) FILTER(WHERE kind<>'short' AND answers->>id::text=answer) correct,
      count(*) FILTER(WHERE kind<>'short') total,
      count(*) FILTER(WHERE kind='short') pending
    FROM public.questions
    WHERE id=ANY(a.question_ids)
    GROUP BY topic
  ) x;

  INSERT INTO public.results(assessment_id,student_id,teacher_id,subject_id,responses,score,total,topic_scores,review_pending)
  VALUES(
    a.id,a.student_id,a.teacher_id,a.subject_id,answers,coalesce(earned,0),coalesce(qty,0),coalesce(ts,'{}'::jsonb),
    EXISTS(SELECT 1 FROM public.questions WHERE id=ANY(a.question_ids) AND kind='short')
  ) RETURNING id INTO rid;
  UPDATE public.assessments SET status='completed' WHERE id=aid;
  RETURN rid;
END $$;

CREATE OR REPLACE FUNCTION public.create_diagnostic(sid uuid, subject uuid, timer int DEFAULT 20) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE
  tid uuid;
  qs uuid[];
  aid uuid;
BEGIN
  SELECT teacher_id INTO tid FROM public.profiles WHERE id=sid;
  IF tid IS NULL OR NOT (sid=auth.uid() OR tid=auth.uid() AND public.has_role(auth.uid(),'teacher')) THEN
    RAISE EXCEPTION 'Student is not assigned to this teacher';
  END IF;

  SELECT array_agg(id) INTO qs
  FROM (
    SELECT id
    FROM (
      SELECT q.id,q.topic,
        row_number() OVER(
          PARTITION BY q.topic
          ORDER BY (q.kind='short') DESC,(q.kind='application') DESC,random()
        ) AS topic_position
      FROM public.questions q
      WHERE q.subject_id=subject AND (q.teacher_id=tid OR q.teacher_id IS NULL)
    ) ranked
    ORDER BY topic_position,random()
    LIMIT 12
  ) selected;

  IF qs IS NULL OR array_length(qs,1)<10 THEN
    RAISE EXCEPTION 'At least ten questions are required';
  END IF;
  INSERT INTO public.assessments(student_id,teacher_id,subject_id,title,question_ids,timer_minutes)
  VALUES(sid,tid,subject,'Initial diagnostic',qs,timer) RETURNING id INTO aid;
  RETURN aid;
END $$;

CREATE OR REPLACE FUNCTION public.generate_personalised(rid uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE
  r public.results;
  qs uuid[] := ARRAY[]::uuid[];
  part uuid[];
  aid uuid;
  desired text;
BEGIN
  SELECT * INTO r FROM public.results WHERE id=rid;
  IF NOT FOUND OR NOT (r.student_id=auth.uid() OR r.teacher_id=auth.uid() AND public.has_role(auth.uid(),'teacher')) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  FOREACH desired IN ARRAY ARRAY['easy','moderate','application'] LOOP
    SELECT array_agg(id) INTO part
    FROM (
      SELECT q.id
      FROM public.questions q
      LEFT JOIN (
        SELECT key AS topic,(value->>'percentage')::numeric AS percentage
        FROM jsonb_each(r.topic_scores)
      ) performance ON performance.topic=q.topic
      WHERE q.subject_id=r.subject_id
        AND (q.teacher_id=r.teacher_id OR q.teacher_id IS NULL)
        AND q.difficulty=desired
        AND NOT q.id=ANY(qs)
      ORDER BY
        CASE WHEN performance.percentage<70 THEN 0 ELSE 1 END,
        EXISTS(SELECT 1 FROM public.assessments a WHERE a.student_id=r.student_id AND q.id=ANY(a.question_ids)),
        random()
      LIMIT 4
    ) selected;
    IF part IS NOT NULL THEN qs:=qs||part; END IF;
  END LOOP;

  IF coalesce(array_length(qs,1),0)<12 THEN
    SELECT array_agg(id) INTO part
    FROM (
      SELECT q.id
      FROM public.questions q
      LEFT JOIN (
        SELECT key AS topic,(value->>'percentage')::numeric AS percentage
        FROM jsonb_each(r.topic_scores)
      ) performance ON performance.topic=q.topic
      WHERE q.subject_id=r.subject_id
        AND (q.teacher_id=r.teacher_id OR q.teacher_id IS NULL)
        AND NOT q.id=ANY(qs)
      ORDER BY
        CASE WHEN performance.percentage<70 THEN 0 ELSE 1 END,
        EXISTS(SELECT 1 FROM public.assessments a WHERE a.student_id=r.student_id AND q.id=ANY(a.question_ids)),
        random()
      LIMIT 12-coalesce(array_length(qs,1),0)
    ) selected;
    IF part IS NOT NULL THEN qs:=qs||part; END IF;
  END IF;

  IF coalesce(array_length(qs,1),0)<10 THEN
    RAISE EXCEPTION 'At least ten suitable questions are required';
  END IF;

  INSERT INTO public.assessments(student_id,teacher_id,subject_id,title,kind,status,question_ids,timer_minutes)
  VALUES(r.student_id,r.teacher_id,r.subject_id,'Personalised practice','personalised','draft',qs,20)
  RETURNING id INTO aid;
  RETURN aid;
END $$;