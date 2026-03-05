import { createClient } from '@supabase/supabase-js';

// IMPORTANT:
// 1. Create a new project at https://supabase.com/
// 2. Go to your Supabase project settings > API.
// 3. Find your Project URL and anon public key.
// 4. Replace the placeholder values below.
const supabaseUrl = 'https://pleumvtkmmzuoncjsiig.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBsZXVtdnRrbW16dW9uY2pzaWlnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA0Mzk1ODIsImV4cCI6MjA3NjAxNTU4Mn0.jnWBahcTG1QC6k6Nv5XM_CvB23DgyxIGWGzkkbv4q4E';


if (supabaseUrl.includes('YOUR_PROJECT_ID')) {
    const warningMessage = "Supabase client is not configured. Please update the placeholder values in 'src/services/supabase.ts' with your Supabase project's URL and anon key.";
    console.warn(warningMessage);
    // You could also render this message in the UI to make it more obvious.
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);