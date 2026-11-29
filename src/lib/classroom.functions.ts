import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';

export const getWorkspace = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
 const db = context.supabase;
 const [profiles, roles, subjects, assessments, results] = await Promise.all([
 db.from('profiles').select('*').order('name'), db.from('user_roles').select('role').eq('user_id',context.userId).single(), db.from('subjects').select('*').order('name'), db.from('assessments').select('*').order('created_at',{ascending:false}), db.from('results').select('*').order('submitted_at',{ascending:false})]);
 for (const item of [profiles,roles,subjects,assessments,results]) if(item.error) throw new Error(item.error.message);
 const questions = roles.data?.role === 'teacher' ? await db.from('questions').select('*').order('topic') : {data:[],error:null};
 if(questions.error) throw new Error(questions.error.message);
 return {userId:context.userId,role:roles.data?.role ?? 'student', profiles:profiles.data ?? [],subjects:subjects.data ?? [],assessments:assessments.data ?? [],results:results.data ?? [],questions:questions.data ?? []};
});
export type Workspace = Awaited<ReturnType<typeof getWorkspace>>;
export const loadQuestions = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({id:z.string().uuid()})).handler(async({data,context})=>{
 const r=await context.supabase.rpc('assessment_questions',{aid:data.id}); if(r.error) throw new Error(r.error.message); return r.data;
});
export const submitAssessment = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({id:z.string().uuid(),answers:z.record(z.string(),z.string().max(5000))})).handler(async({data,context})=>{
 const r=await context.supabase.rpc('submit_assessment',{aid:data.id,answers:data.answers}); if(r.error) throw new Error(r.error.message);
 const next=await context.supabase.rpc('generate_personalised',{rid:r.data}); if(next.error) throw new Error('Submission saved, but practice could not be generated: '+next.error.message); return r.data;
});
export const assignDiagnostic = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({studentId:z.string().uuid(),subjectId:z.string().uuid(),timer:z.number().int().min(0).max(180)})).handler(async({data,context})=>{
 const r=await context.supabase.rpc('create_diagnostic',{sid:data.studentId,subject:data.subjectId,timer:data.timer});if(r.error) throw new Error(r.error.message);return r.data;
});
export const generatePractice = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({id:z.string().uuid()})).handler(async({data,context})=>{const r=await context.supabase.rpc('generate_personalised',{rid:data.id});if(r.error) throw new Error(r.error.message);return r.data;});
export const approveAssessment = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({id:z.string().uuid(),title:z.string().min(1),timer:z.number().int().min(0).max(180),questionIds:z.array(z.string().uuid()).min(10).max(15)})).handler(async({data,context})=>{
 const role=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'teacher'});if(!role.data) throw new Error('Teacher access required');
 const r=await context.supabase.from('assessments').update({status:'approved',title:data.title,timer_minutes:data.timer,question_ids:data.questionIds}).eq('id',data.id).eq('teacher_id',context.userId).eq('status','draft').select('id').single();if(r.error) throw new Error(r.error.message);return r.data;
});
export const saveQuestion = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({id:z.string().uuid().optional(),subjectId:z.string().uuid(),topic:z.string().min(1),prompt:z.string().min(5),options:z.array(z.string()),answer:z.string(),explanation:z.string(),kind:z.enum(['mcq','application','short']),difficulty:z.enum(['easy','moderate','application'])})).handler(async({data,context})=>{
 const row={subject_id:data.subjectId,teacher_id:context.userId,topic:data.topic,prompt:data.prompt,options:data.options,answer:data.answer,explanation:data.explanation,kind:data.kind,difficulty:data.difficulty};
 const r=data.id?await context.supabase.from('questions').update(row).eq('id',data.id).eq('teacher_id',context.userId).select('id').single():await context.supabase.from('questions').insert(row).select('id').single();if(r.error) throw new Error(r.error.message);return r.data;
});
export const createStudent = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({name:z.string().min(2),email:z.string().email(),password:z.string().min(10)})).handler(async({data,context})=>{
 const role=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'teacher'});if(!role.data) throw new Error('Teacher access required');
 const me=await context.supabase.from('profiles').select('is_demo').eq('id',context.userId).single();
 if(me.data?.is_demo && !data.email.endsWith('@demo.smartclassroom.school')) throw new Error('The shared demo can create fictional demo addresses only. Use a private teacher account for real students.');
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const r=await supabaseAdmin.auth.admin.createUser({email:data.email,password:data.password,email_confirm:true,user_metadata:{name:data.name}});if(r.error) throw new Error(r.error.message);
 if(!r.data.user) throw new Error('Account creation failed');
 const p=await supabaseAdmin.from('profiles').update({teacher_id:context.userId,is_demo:me.data?.is_demo ?? false}).eq('id',r.data.user.id);if(p.error) throw new Error('Account created but assignment failed; contact the classroom owner.');return r.data.user.id;
});
