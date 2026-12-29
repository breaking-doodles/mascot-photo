function stop(stream) {
  stream?.getTracks().forEach(track => track.stop());
}

function direction(label) {
  if (/back|rear|environment|後|后|背/i.test(label)) return "environment";
  if (/front|user|face|前/i.test(label)) return "user";
}

function actual(stream) {
  const [track] = stream.getVideoTracks();
  return track.getSettings?.()?.facingMode || direction(track.label);
}

export function camera(video) {
  let version = 0;

  function close() {
    version++;
    stop(video.srcObject);
    video.srcObject = null;
  }

  async function open(facing, onEnd) {
    close();
    const request = version;
    try {
      const devices = navigator.mediaDevices;
      const get = constraint => devices.getUserMedia({
        video: { ...constraint, width: { ideal: 1920 }, height: { ideal: 1440 } },
      });
      function unavailable(error) {
        if (!["OverconstrainedError", "NotFoundError"].includes(error.name)) throw error;
      }

      let stream = await get({ facingMode: { exact: facing } }).catch(unavailable);
      if (request !== version) return stop(stream);
      // 有些瀏覽器會忽略指定的方向，仍給另一顆，要關掉再找。
      if (stream && (actual(stream) || facing) !== facing) {
        stop(stream);
        stream = null;
      }
      if (!stream) {
        // 有些內建瀏覽器只能用裝置編號指定鏡頭。
        const list = await devices.enumerateDevices?.() ?? [];
        if (request !== version) return;
        const match = list.find(d => d.kind === "videoinput" && d.deviceId && direction(d.label) === facing);
        if (match) {
          stream = await get({ deviceId: { exact: match.deviceId } }).catch(unavailable);
          if (request !== version) return stop(stream);
        }
      }
      if (!stream) {
        stream = await get({ facingMode: { ideal: facing } });
        if (request !== version) return stop(stream);
      }
      const [track] = stream.getVideoTracks();
      track.onended = () => {
        if (request === version) onEnd();
      };
      video.srcObject = stream;
      const mode = actual(stream) || facing;
      video.classList.toggle("mirror", mode === "user");
      await video.play();
      if (request === version) return mode;
    } catch (error) {
      if (request !== version) return;
      close();
      throw error;
    }
  }
  return { open, close };
}
