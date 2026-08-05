-- ============================================================
-- ResumeIQ — Optional Dev Seed
-- Only run locally. Never run against production.
-- ============================================================

-- This file intentionally contains no real user data.
-- To test locally:
--   1. Create a user via Supabase Auth UI or the signup flow
--   2. Copy the UUID from auth.users
--   3. Insert a test analysis row manually or via the app

-- Example test analysis (replace <your-user-uuid>):
/*
insert into public.analyses (
    user_id,
    resume_filename,
    job_title,
    company_name,
    job_description,
    ats_score,
    placement_score,
    executive_summary,
    result_json
) values (
    '<your-user-uuid>',
    'test_resume.pdf',
    'Software Engineer',
    'Acme Corp',
    'We are looking for a software engineer with Python and React experience...',
    72,
    68,
    'Strong candidate with relevant Python and web development experience. Missing cloud infrastructure exposure.',
    '{
        "ats_score": 72,
        "placement_score": 68,
        "executive_summary": "Strong candidate with relevant Python and web development experience.",
        "matching_skills": ["Python", "React", "FastAPI"],
        "missing_keywords": ["AWS", "Docker", "Kubernetes"],
        "strengths": ["Strong Python background", "Full-stack experience"],
        "weaknesses": ["No cloud experience listed"],
        "improvement_suggestions": ["Add AWS certifications", "Include Docker projects"],
        "recommended_roles": ["Backend Developer", "Full Stack Engineer"]
    }'::jsonb
);
*/
