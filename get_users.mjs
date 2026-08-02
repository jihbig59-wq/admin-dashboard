import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://qwmdvzmgheztbuavlxaf.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF3bWR2em1naGV6dGJ1YXZseGFmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg0MTQ5MzQsImV4cCI6MjA2Mzk5MDkzNH0.zkk_9EMcY6xnKkR4Uzeii6LPtnQzPiBahi66hpo3RGg";

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function getUsers() {
  try {
    const { data, error } = await supabase
      .from("User")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      console.error("Error:", error.message);
    } else {
      console.log(JSON.stringify(data, null, 2));
    }
  } catch (err) {
    console.error("Exception:", err.message);
  }
}

getUsers();
