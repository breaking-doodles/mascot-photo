function stop(stream) {
  stream?.getTracks().forEach(track => track.stop());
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
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: facing }, width: { ideal: 1920 }, height: { ideal: 1440 } },
      });
      // 權限視窗關閉前，使用者可能已離開或改選其他鏡頭。
      if (request !== version) return stop(stream);
      const [track] = stream.getVideoTracks();
      track.onended = () => {
        if (request === version) onEnd();
      };
      video.srcObject = stream;
      const mode = track.getSettings().facingMode || facing;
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
