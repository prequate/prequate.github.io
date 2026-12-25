// owner: B
// The event bus (plan 7.4). Nothing else passes messages between modules.
(function (PQ) {
  var map = {};
  PQ.bus = {
    on: function (name, fn) { (map[name] = map[name] || []).push(fn); },
    off: function (name, fn) { map[name] = (map[name] || []).filter(function (f) { return f !== fn; }); },
    emit: function (name, detail) {
      (map[name] || []).slice().forEach(function (fn) {
        try { fn(detail); } catch (e) { console.warn('[bus] ' + name, e); } // one broken listener must not stop the rest
      });
    }
  };
})(window.PQ = window.PQ || {});
