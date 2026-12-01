const content = document.querySelector("#content");
const status = document.querySelector("#status");

function section(title) {
  const element = document.createElement("section");
  const heading = document.createElement("h2");
  heading.textContent = title;
  element.append(heading);
  return element;
}

function renderManual(manual) {
  if (manual.type === "pdf") {
    const element = section("사용설명서");
    const link = document.createElement("a");
    link.href = manual.file;
    link.textContent = "PDF 열기";
    element.append(link);
    return [element];
  }
  return manual.pages.map(({ title, file }) => {
    const element = section(title);
    const link = document.createElement("a");
    const image = document.createElement("img");
    link.href = file;
    link.setAttribute("aria-label", title + " 원본 이미지 열기");
    image.src = file;
    image.alt = "사용설명서 " + title;
    link.append(image);
    element.append(link);
    return element;
  });
}

function renderVideo(address) {
  const url = new URL(address);
  if (url.protocol !== "https:") throw new Error("Use an HTTPS embed URL.");
  const element = section("사용법 영상");
  const player = document.createElement("iframe");
  player.title = "앰플 토닉 도포기 사용법 영상";
  player.src = url.href;
  player.allowFullscreen = true;
  element.append(player);
  return element;
}

try {
  const response = await fetch("./guide.json", { cache: "no-cache" });
  if (!response.ok) throw new Error("Guide configuration unavailable.");
  const { mode, manual, videoEmbedUrl } = await response.json();
  const sections = [];
  if (mode === "manual" || mode === "both") sections.push(...renderManual(manual));
  if (mode === "video" || mode === "both") sections.push(renderVideo(videoEmbedUrl));
  if (sections.length === 0) throw new Error("Nothing to display.");
  content.replaceChildren(...sections);
  status.remove();
} catch {
  status.textContent = "설명서를 불러오지 못했습니다. 잠시 후 페이지를 다시 열어 주세요.";
}
