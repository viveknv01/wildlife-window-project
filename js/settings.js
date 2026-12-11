// UI preferences only. Do not store sightings, captures, or other player records.
(() => {
  const KEY = 'ww_always_curtain_raised';
  const HQ_KEY = 'ww_camera_hq_capture';
  const LIGHT_KEY = 'ww_realtime_lighting';
  const NIGHT_KEY = 'ww_night_enabled';
  const TIME_KEY = 'ww_control_time';

  function readFlag(key, onValue) {
    try {
      return localStorage.getItem(key) === onValue;
    } catch (err) {
      return false;
    }
  }

  function writeOnOff(key, on) {
    try {
      if (on) localStorage.setItem(key, '1');
      else localStorage.removeItem(key);
    } catch (err) {
      // Storage blocked (private mode); the toggle still works for this visit.
    }
  }

  function getAlwaysCurtainRaised() {
    return readFlag(KEY, '1');
  }

  function setAlwaysCurtainRaised(on) {
    writeOnOff(KEY, on);
  }

  function getCameraHqCapture() {
    return readFlag(HQ_KEY, '1');
  }

  function setCameraHqCapture(on) {
    writeOnOff(HQ_KEY, on);
  }

  // Default on: missing or anything other than '0' means lighting follows the clock.
  function getRealtimeLighting() {
    try {
      return localStorage.getItem(LIGHT_KEY) !== '0';
    } catch (err) {
      return true;
    }
  }

  function setRealtimeLighting(on) {
    try {
      if (on) localStorage.removeItem(LIGHT_KEY);
      else localStorage.setItem(LIGHT_KEY, '0');
    } catch (err) {
      // Storage blocked (private mode); the toggle still works for this visit.
    }
  }

  // Default on: missing or anything other than '0' means overnight can use the night look.
  function getNightEnabled() {
    try {
      return localStorage.getItem(NIGHT_KEY) !== '0';
    } catch (err) {
      return true;
    }
  }

  function setNightEnabled(on) {
    try {
      if (on) localStorage.removeItem(NIGHT_KEY);
      else localStorage.setItem(NIGHT_KEY, '0');
    } catch (err) {
      // Storage blocked (private mode); the toggle still works for this visit.
    }
  }

  // Default off. The chosen clock time is not stored — only whether the clock can be set.
  function getControlTime() {
    return readFlag(TIME_KEY, '1');
  }

  function setControlTime(on) {
    writeOnOff(TIME_KEY, on);
  }

  window.WildlifeSettings = {
    getAlwaysCurtainRaised,
    setAlwaysCurtainRaised,
    getCameraHqCapture,
    setCameraHqCapture,
    getRealtimeLighting,
    setRealtimeLighting,
    getNightEnabled,
    setNightEnabled,
    getControlTime,
    setControlTime
  };
})();
