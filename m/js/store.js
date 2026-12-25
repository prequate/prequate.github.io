// owner: B
// PQ.store (plan 7.4, 4.10): localStorage with a memory fallback. Values are JSON.
// Keys are the short names in 4.10 ('device', 'me', 'answers', 'word', 'draft', 'tray', 'sign', 'q', 'stage').
// They are stored as 'gavs.<key>'; a key already starting 'gavs.' is used as is.
// A non-live session (?s=rehearsal) gets its own space, 'gavs.rehearsal.<key>', so rehearsal answers never
// show as answered in the live session on the same phone.
(function (PQ) {
  var mem = {};
  var ls = null;
  try { ls = window.localStorage; ls.setItem('gavs.t', '1'); ls.removeItem('gavs.t'); } catch (e) { ls = null; }

  var s = new URLSearchParams(location.search).get('s');
  var live = (PQ.META && PQ.META.session) || 'gavs26-ai';
  var space = (s && /^[a-z0-9-]{3,32}$/.test(s) && s !== live) ? 'gavs.' + s + '.' : 'gavs.';

  function full(key) { return key.indexOf('gavs.') === 0 ? key : space + key; }

  PQ.store = {
    get: function (key) {
      var k = full(key), raw = null;
      if (k in mem) raw = mem[k];
      else if (ls) { try { raw = ls.getItem(k); } catch (e) { raw = null; } }
      if (raw === null) return null;
      try { return JSON.parse(raw); } catch (e) { return null; } // a fresh copy each time: callers must set() to save
    },
    set: function (key, value) {
      var k = full(key);
      if (value === undefined || value === null) { delete mem[k]; if (ls) { try { ls.removeItem(k); } catch (e) {} } return; }
      mem[k] = JSON.stringify(value); // memory holds the latest, so a full or blocked storage never loses a tap
      if (ls) { try { ls.setItem(k, mem[k]); } catch (e) {} }
    }
  };
})(window.PQ = window.PQ || {});
