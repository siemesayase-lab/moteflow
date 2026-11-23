// ==============================================================================
// MoteFlow Supabase Client & Realtime Sync Layer
// Konfigurerad för säker integration med Supabase Auth, PostgreSQL & Realtime
// ==============================================================================

(function() {
  'use strict';

  // Standardvärden eller från localStorage / Miljövariabler
  const SUPABASE_CONFIG = {
    url: localStorage.getItem('moteflow_supabase_url') || '',
    anonKey: localStorage.getItem('moteflow_supabase_anon_key') || ''
  };

  let supabaseClient = null;

  // Initiera Supabase-klienten om credentials finns
  function initSupabase() {
    if (window.supabase && SUPABASE_CONFIG.url && SUPABASE_CONFIG.anonKey) {
      try {
        supabaseClient = window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
        console.log('✅ Supabase ansluten framgångsrikt till MoteFlow');
        return true;
      } catch (err) {
        console.error('Kunde inte initialisera Supabase:', err);
      }
    }
    return false;
  }

  // Global MoteFlow Database API
  window.MoteFlowDB = {
    isConfigured: function() {
      return Boolean(supabaseClient);
    },

    setCredentials: function(url, anonKey) {
      SUPABASE_CONFIG.url = url.trim();
      SUPABASE_CONFIG.anonKey = anonKey.trim();
      localStorage.setItem('moteflow_supabase_url', SUPABASE_CONFIG.url);
      localStorage.setItem('moteflow_supabase_anon_key', SUPABASE_CONFIG.anonKey);
      return initSupabase();
    },

    getClient: function() {
      return supabaseClient;
    },

    // Auth Helpers
    signUp: async function(email, password, fullName, company) {
      if (!supabaseClient) return null;
      return await supabaseClient.auth.signUp({
        email: email,
        password: password,
        options: {
          data: {
            name: fullName,
            company: company
          }
        }
      });
    },

    signIn: async function(email, password) {
      if (!supabaseClient) return null;
      return await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
      });
    },

    signOut: async function() {
      if (!supabaseClient) return null;
      return await supabaseClient.auth.signOut();
    },

    getUser: async function() {
      if (!supabaseClient) return null;
      const { data } = await supabaseClient.auth.getUser();
      return data?.user || null;
    },

    // Leads API
    fetchLeads: async function() {
      if (!supabaseClient) return null;
      const { data, error } = await supabaseClient
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) {
        console.error('Fel vid hämtning av leads:', error);
        return null;
      }
      return data;
    },

    saveLead: async function(lead) {
      if (!supabaseClient) return null;
      const { data, error } = await supabaseClient
        .from('leads')
        .upsert(lead)
        .select();
      if (error) console.error('Fel vid sparande av lead:', error);
      return data ? data[0] : null;
    },

    deleteLead: async function(id) {
      if (!supabaseClient) return false;
      const { error } = await supabaseClient.from('leads').delete().eq('id', id);
      return !error;
    },

    // Meetings API
    fetchMeetings: async function() {
      if (!supabaseClient) return null;
      const { data, error } = await supabaseClient
        .from('meetings')
        .select('*')
        .order('date', { ascending: true });
      if (error) {
        console.error('Fel vid hämtning av möten:', error);
        return null;
      }
      return data;
    },

    saveMeeting: async function(meeting) {
      if (!supabaseClient) return null;
      const { data, error } = await supabaseClient
        .from('meetings')
        .upsert(meeting)
        .select();
      if (error) console.error('Fel vid sparande av möte:', error);
      return data ? data[0] : null;
    }
  };

  // Försök initiera vid start
  window.addEventListener('DOMContentLoaded', () => {
    initSupabase();
  });
})();
