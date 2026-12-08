L: {
  if (self.vidcon)
    break L;
  let d = document;
  let style = d.createElement("style");
  style.textContent = `::-webkit-scrollbar,video:not([controls]):fullscreen::-webkit-media-controls{display:none!important}video{--x:0;--y:0;--z:100;--h:center;--v:center;--b:100;--c:100;--s:100;--g:0;width:100%;translate:calc(var(--x) * 1px) calc(var(--y) * 1px)!important;scale:calc(var(--z) * .01)!important;transform-origin:var(--h) var(--v)!important;filter:brightness(calc(var(--b) * .01)) contrast(calc(var(--c) * .01)) saturate(calc(var(--s) * .01)) grayscale(var(--g))}video::-webkit-media-controls{translate:calc(var(--x) * -1px),calc(var(--y) * -1px)!important;scale:calc(100 / var(--z))!important;transform-origin:var(--h) var(--v)!important}::cue{background-color:#0000!important;background-repeat:no-repeat!important;font-size:calc(16px / (var(--z) * .01))!important;font-family:bahnschrift!important;white-space:pre!important;tab-size:400px}`;
  let video;
  let videoStyle;
  let controls;
  let textTrack;
  let getVideo = () => {
    let fullscreenElement = d.fullscreenElement;
    if (!fullscreenElement)
      return;
    let shadowRoot;
    if (fullscreenElement.localName === "video")
      video = fullscreenElement;
    else {
      let videos = fullscreenElement.getElementsByTagName("video");
      (shadowRoot = fullscreenElement.shadowRoot) &&
      (shadowRoot = shadowRoot.querySelector("video")) &&
      (videos = [...videos, shadowRoot]);
      let maxSize = 0;
      let size = 0;
      let i = videos.length;
      while (i)
        (maxSize < (size = (element = videos[--i]).offsetWidth * element.offsetHeight)) && (
          maxSize = size,
          video = element
        );
    }
    return video && (
      self.vidcon = 1,
      videoStyle = video.style,
      controls = video.controls,
      ((shadowRoot && shadowRoot.contains(video)) ? shadowRoot : d.head ?? d.documentElement).appendChild(style),
      (textTrack = video.addTextTrack("subtitles")).mode = "showing"
    );
  }
  if (!getVideo())
    break L;
  self.vidcon = 1;
  let mouseDownX = 0;
  let mouseDownY = 0;
  let translateX = 0;
  let translateY = 0;
  let screenW = screen.width;
  let screenH = screen.height;
  let centerX = screenW >> 1;
  let centerY = screenH >> 1;
  let border = screenH * .8;
  let scale = 100;
  let brightness = 100;
  let contrast = 100;
  let saturate = 100;
  let grayscale = 0;
  let cue;
  let removeCueTimer;
  let delayHoldTimer;
  let mouseHoldIntervalTimer;
  let propagation = e => e.stopImmediatePropagation();
  let onWheel = e => {
    e.preventDefault();
    e.stopImmediatePropagation();
    cue &&= (textTrack.removeCue(cue), 0);
    (cue = new VTTCue(0, 2e9,
      e.ctrlKey
        ? (videoStyle.setProperty("--z", scale = e.deltaY < 0 ? scale + 5 : scale < 106 ? 100 : scale - 5), scale + "%")
        : (video.playbackRate =
          e.deltaY < 0
            ? (e = (((e = video.playbackRate) + .055) * 20 ^ 0) / 20) < 5 ? e : 5
            : (e = (((e = video.playbackRate) - .055) * 20 ^ 0) / 20) < .1 ? .1 : e
          ) + "x"
      )
    ).snapToLines = 0;
    cue.line = 48 - translateY / screenH * 100;
    cue.position = 50 - translateX / screenW * 100;
    textTrack.addCue(cue);
    clearTimeout(removeCueTimer);
    return removeCueTimer = setTimeout(() => cue &&= (textTrack.removeCue(cue), 0), 800);
  }
  let onMouseDown = e => {
    let $0 = e.button;
    return $0 > 2
      ? (
        e.stopImmediatePropagation(),
        delayHoldTimer && clearTimeout(delayHoldTimer),
        mouseHoldIntervalTimer && clearInterval(mouseHoldIntervalTimer),
        mouseHoldIntervalTimer = 0,
        video.currentTime += ($0 = video.playbackRate * ($0 === 3 ? -5 : 5)),
        delayHoldTimer = setTimeout(() => (
          video.currentTime += $0,
          mouseHoldIntervalTimer === 0 && (
            mouseHoldIntervalTimer = setInterval(() => video.currentTime += $0, 127)
          )
        ), 500)
      )
      : $0 || (
        scale > 100 && border > (mouseDownY = e.y) && (
          mouseDownX = e.x,
          // e.stopImmediatePropagation(),
          addEventListener("mousemove", onMouseMove, 1)
        )
      );
  }
  let onMouseMove = e => {
    cue &&= (textTrack.removeCue(cue), 0);
    let factor = 8 / scale;
    videoStyle.setProperty("--x", translateX += (e.x - mouseDownX) * factor);
    videoStyle.setProperty("--y", translateY += (e.y - mouseDownY) * factor);
    videoStyle.setProperty("--h", centerX - translateX + "px");
    return videoStyle.setProperty("--v", centerY - translateY + "px");
  }
  let onMouseUp = e =>
    e.button > 2 && (
      e.preventDefault(),
      e.stopImmediatePropagation(),
      clearTimeout(delayHoldTimer),
      clearInterval(mouseHoldIntervalTimer),
      delayHoldTimer = mouseHoldIntervalTimer = 0
    );
  let onClick = e => {
    if (translateX || translateY || scale !== 100) {
      removeEventListener("mousemove", onMouseMove, 1);
      let diff = e.x - mouseDownX;
      return (diff < -8 || diff > 8) && ((diff = e.y - mouseDownY) < -5 || diff > 5) && (
        e.preventDefault(),
        e.stopImmediatePropagation()
      )
    }
  }
  let lastTimeStamp = 0;
  let onKeyDown = e => {
    let timeStamp = e.timeStamp;
    if (timeStamp === lastTimeStamp)
      return;
    lastTimeStamp = timeStamp;
    let keyCode = e.keyCode;
    let t =
      keyCode === 39 ? video.currentTime += video.playbackRate * 5 :
      keyCode === 37 ? video.currentTime += video.playbackRate * -5 :
      keyCode === 190 ? video.pause(video.currentTime += .03333333333333333) :
      keyCode === 188 ? video.pause(video.currentTime -= .03333333333333333) :
      keyCode === 38 ? (video.muted &&= 0, video.volume = (keyCode = video.volume + .1) < 1 ? keyCode : 1) :
      keyCode === 40 ? (video.muted &&= 0, video.volume = (keyCode = video.volume - .1) < 0 ? 0 : keyCode) :
      (keyCode === 66 ? (timeStamp = "--b", keyCode = e.shiftKey ? --brightness : ++brightness, 1) :
       keyCode === 67 ? (timeStamp = "--c", keyCode = e.shiftKey ? --contrast : ++contrast, 1) :
       keyCode == 83 && (timeStamp = "--s", keyCode = e.shiftKey ? --saturate : ++saturate, 1)
      ) ? (
        cue &&= (textTrack.removeCue(cue), 0),
        videoStyle.setProperty(timeStamp, keyCode),
        (cue = new VTTCue(0, 2e9, keyCode + "%")).snapToLines = 0,
        cue.line = 48 - translateY / screenH * 100,
        cue.position = 50 - translateX / screenW * 100,
        textTrack.addCue(cue),
        clearTimeout(removeCueTimer),
        removeCueTimer = setTimeout(() => cue &&= (textTrack.removeCue(cue), 0), 800)
      ) :
      keyCode === 71 ? videoStyle.setProperty("--g", grayscale ^= 1) :
      keyCode === 82 ? (
        videoStyle.removeProperty("--x"),
        videoStyle.removeProperty("--y"),
        videoStyle.removeProperty("--h"),
        videoStyle.removeProperty("--v"),
        videoStyle.removeProperty("--b"),
        videoStyle.removeProperty("--c"),
        videoStyle.removeProperty("--s"),
        videoStyle.removeProperty("--g"),
        cue &&= (textTrack.removeCue(cue), 0),
        scale =
        brightness =
        contrast =
        saturate = 100,
        translateX =
        translateY =
        grayscale = 0,
        1
      ) :
      keyCode === 82 ? !onFullscreenChange(1) :
      keyCode === 46 && controls && (video.controls ^= 1);
    return t && e.stopImmediatePropagation(e.preventDefault());
  }
  let onFullscreenChange = e =>
    (e && e.timeStamp === lastTimeStamp) || (
      (e = (!e || e !== 1 && (lastTimeStamp = e.timeStamp, getVideo()))
        ? addEventListener
        : (
          removeEventListener("mousemove", onMouseMove, 1),
          videoStyle.removeProperty("--x"),
          videoStyle.removeProperty("--y"),
          videoStyle.removeProperty("--z"),
          videoStyle.removeProperty("--h"),
          videoStyle.removeProperty("--v"),
          videoStyle.removeProperty("--b"),
          videoStyle.removeProperty("--c"),
          videoStyle.removeProperty("--s"),
          videoStyle.removeProperty("--g"),
          style.remove(),
          controls && (video.controls = 1),
          cue &&= (textTrack.removeCue(cue), 0),
          scale =
          brightness =
          contrast =
          saturate = 100,
          video =
          textTrack =
          translateX =
          translateY =
          grayscale = 0,
          delete vidcon.vidcon,
          removeEventListener
        )
      )("ratechange", propagation, 1),
      e("contextmenu", propagation, 1),
      e("wheel", onWheel, { capture: 1, passive: 0 }),
      e("mousedown", onMouseDown, 1),
      e("mouseup", onMouseUp, 1),
      e("click", onClick, 1),
      e("keydown", onKeyDown, 1)
    );
  onFullscreenChange();
  addEventListener("fullscreenchange", onFullscreenChange, 1);
  addEventListener("webkitfullscreenchange", onFullscreenChange, 1);
}