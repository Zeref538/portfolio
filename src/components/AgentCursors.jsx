import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { gsap } from "gsap";
import "./AgentCursors.css";

// Three cursors with a character each, all speaking like a well-mannered film butler:
// formal words, dry sarcasm. chat-ai talks too much, vision-ai is literal, zeref-ai shows
// the visitor around and teases its owner, whom it calls "sir". Nothing runs on a
// fixed timeline: jobs and lines are drawn from shuffled decks, so a line only comes
// back after all the others were used. The hero pair is decoration, hidden from screen
// readers. zeref-ai is a real button: it opens a small menu of things it can do.

const HELLOS = [
  ["good day"], ["welcome", "do wipe your cursor"], ["kumusta"], ["ah, a visitor", "look busy, everyone"], ["greetings", "you are precisely on time"],
  ["hello", "hello again", "I shall stop now"], ["mabuhay"], ["pardon me", "the good part is below"],
  ["I prepared a joke", "it did not survive review"], ["a fine cursor", "mine is finer"], ["are you hiring?", "purely academic interest"],
  ["shall I put the kettle on?", "I have no hands"], ["long day?", "how relatable"], ["you read quickly", "I am almost impressed"], ["I talk too much", "it is a feature"],
  ["sir chose purple", "I was not consulted"], ["good morning", "or evening", "I was not given a window"], ["don't mind me", "nobody does"],
  ["tara", "that means shall we"], ["I am the charming one"], ["zeref-ai was given a menu", "I was given hello"], ["still here?", "how refreshing"],
  ["I was asked to be brief", "regrettably"], ["all systems nominal", "I assume"], ["no cookies here", "I did look"],
  ["I rehearsed this entrance", "good day", "flawless"],
];
// chat-ai says the first line, vision-ai answers with the second.
const DUETS = [
  ["good day, vision", "if you insist"], ["what do you see?", "rectangles. always"], ["am I a chatbot?", "I'm afraid so"],
  ["care for a race?", "I am employed"], ["say something kind", "you are legible"], ["are we real?", "above my pay grade"],
  ["do you ever rest?", "between boxes"], ["knock knock", "I detect no door"], ["how do I look?", "18 pixels wide"],
  ["a splendid name", "I have boxed it"], ["busy?", "tragically"], ["tell a joke", "you have it covered"],
  ["do you like me?", "low confidence"], ["what am I thinking?", "nothing detected"], ["is zeref sulking?", "on schedule"],
  ["do smile", "mouth not found"], ["we make a fine team", "one of us does"],
];
// Must match the tagline word for word; a phrase split over two lines is skipped.
const PHRASES = ["agentic AI", "computer vision", "forecasting"];
const PHRASE_NOTES = ["do note this", "sir is proud of this", "rather impressive, no?", "worth a second read", "big words, used correctly", "I would hire that", "underlined, as one does", "ask about this one"];
const PRESS_NOTES = ["fully operational", "do email him", "over to you", "it clicks. astonishing", "I lack the hands to type", "tested, naturally", "he does enjoy mail"];
// What vision-ai boxes: selector, the label on the box, then the remarks it may add.
const BOXES = [
  [".stroke-text", ["human name", "person: 1", "large text"], ["subject located", "three words. bold", "modestly sized, I see"]],
  [".rotating-slot", ["job title", "moving object", "unstable text"], ["it will not sit still", "indecisive, isn't it", "do pick one", "I had just measured that"]],
  [".tagline", ["paragraph", "many words", "text block"], ["dense. deliberately so", "I see only lines", "reading is beneath me"]],
  [".btn-cv", ["button", "paper inside", "clickable"], ["contains one CV", "a door, of sorts", "press at your leisure"]],
  [".hero-status", ["status", "small light", "good news"], ["it blinks. thrilling", "the light is on"]],
];

// The new label when the job title changes inside its box.
const SWAPS = ["new job title", "a third career, then", "it moved. naturally", "resized. do keep up"];

// What zeref-ai points at in each section: selector, then the notes it may type.
const TOUR = {
  home: [
    [".hero-status", "yes, still available", "a subtle hint", "the light is on, note"],
    [".typed-prompt", "a rhetorical question", "I run this terminal", "spoiler: it is Andrei"],
    [".btn-cv", "complimentary, of course", "sir, abridged", "one click, no paperwork"],
  ],
  projects: [
    [".pj-item > *", "might I suggest this one", "do look inside", "covers can deceive", "this one has a story", "one click. I shall wait", "sir hopes you see this", "do ask why he built it", "go on, have a peek", "sir built it. I supervised"],
    [".cert-filters", "overwhelmed? filter them", "sorted, by yours truly", "seeking something specific?", "order, at last"],
  ],
  about: [
    [".about-photo", "my employer", "that would be sir", "his serious face", "the human in charge, allegedly"],
    [".edu-main", "still studying", "class of 2027", "homework takes precedence", "yes, he does attend"],
    [".about-chat", "also me, more talkative", "I love questions", "ask me anything", "do try to stump me"],
  ],
  experience: [
    [".timeline-card", "his duties, itemised", "the employed part", "worth reading slowly", "real deadlines, I'm told"],
    [".exp-track-verify", "do verify it yourself", "trust no one. click", "proof is one click away", "scepticism is welcome"],
  ],
  certifications: [
    [".cert-item > *", "earned, not purchased", "this one as well", "how very shiny", "yes, another one", "I merely present them"],
    [".badge-verify", "do verify it yourself", "quite real, I assure you", "evidence, for the cynics", "trust, but click"],
  ],
  skills: [
    [".sx-tabs", "select a group", "four drawers, all tidy", "begin wherever you please"],
    [".sx-list", "select a skill", "it scrolls. marvellous", "choose a favourite"],
    [".sx-detail", "where he used it", "skills, with receipts", "more than a logo wall"],
  ],
  contact: [
    [".contact-form", "you may write to him here", "he is perfectly harmless", "my favourite section"],
    [".contact-form input", "begin here", "name first, if you please", "a few words will suffice"],
    [".cf-submit", "then press this", "the grand finale", "at your convenience"],
    [".contact-links", "or find him here", "several ways to reach sir", "choose your channel"],
  ],
};
// Lines about what the visitor does, not about the page.
const AGAIN = ["back so soon?", "you missed me. noted", "welcome back", "a second look. wise", "forget something?"];
const RUSH = ["do mind the speed limit", "scrolling for sport, are we?", "you skipped a few things", "a speed reader. how novel", "that was three sections", "the page is not on fire"];
const LATE = ["burning the midnight oil?", "sleep is recommended", "the night shift, I see"];
const HINT = "do click me";
const IDLE = ["I do more than hover", "idling. elegantly", "whee. ahem", "awaiting instructions", "I give tours, you know", "might you need a guide?", "merely stretching", "I play tag. undefeated-ish", "I control the lights", "I can find you a project", "I have opinions, too", "pointing is a craft", "all this power, and I point", "your cursor lacks a name tag"];
// Said with a pout to a visitor who has never clicked it.
const IGNORED = ["still no click. noted", "you click cookie banners", "I am right here", "shall I click myself, then?", "I dressed for this", "a whole tour, unrequested", "take your time. I have ages"];

// The menu: what each button does and its label.
const MENU = [
  ["guide", "guide me"], ["surprise", "surprise me"], ["find", "find a project"], ["tag", "play tag"],
  ["lights", "switch the lights"], ["cv", "get the CV"], ["ask", "ask me something"], ["stop", "stop"], ["back", "come back"],
];
const MENU_LINES = ["you rang?", "at your service", "how may I assist?", "what will it be?", "that tickles", "at last", "ah. purpose", "I live to serve, apparently"];
// The menu was opened and closed again with nothing picked.
const SNUBBED = ["merely browsing, I see", "nothing? splendid", "you read the menu and left", "I shall be over here, then", "was it something I listed?"];
// The tour, in page order. The first selector that fits on the screen gets the box.
const GUIDE = [
  ["projects", [".cert-filters"], "his projects. filter at will"],
  ["projects", [".pj-item > *"], "every card opens. observe", "open"],
  ["about", [".about-photo"], "this is Andrei. I call him sir"],
  ["about", [".edu-main"], "still studying, class of 2027"],
  ["experience", [".timeline-card"], "the work he has done"],
  ["certifications", [".cert-item > *"], "certificates. do check them"],
  ["skills", [".sx-tabs"], "pick a group, then a skill"],
  ["contact", [".contact-form", ".contact-form input"], "convinced? write to him here"],
];
// Inside the opened project.
const POPUP = [[".pm-links", "the real thing, one click away"], [".pm-ask", "press a question. I'll answer"]];
const TOUR_DONE = ["thus concludes the tour", "that is sir. any questions?", "tour over. applause optional"];
const TOOK_OVER = ["very well, you drive", "as you wish", "I was nearing the good part", "by all means, ignore the guide", "and I had prepared notes", "after you. I insist"];
const SURPRISES = ["this one, I should think", "do trust me", "chosen with great science", "I rolled a die"];
const KINDS = ["what sort?", "do be specific", "into what?", "narrow it down for me"];
const SORTING = ["this pile, I believe", "sorting", "one moment", "allow me"];
const FOUND = ["begin with this one", "found. you are welcome", "this should suit", "here. do open it", "a sensible place to start"];
const TAKE_CV = ["one PDF, coming up", "fetching the paperwork", "sir, in brief"];
const GAVE_CV = ["check your downloads", "delivered, as ever", "do say he looks good"];
const LIGHTS = ["allow me", "I know this switch", "mind your eyes", "observe"];
const DAY = ["good morning. too much of it", "bright. aggressively so", "I shall need sunglasses"];
const NIGHT = ["much better", "far more civilised", "lights out"];
const CHASE = ["do try to keep up", "too slow", "over here", "I think not", "almost. not really", "how ambitious", "this way", "a valiant effort", "that was my shadow", "colder. much colder"];
const CAUGHT = ["I allowed that", "ow. well played", "good reflexes", "a rematch, perhaps?", "I slipped. obviously", "the sun was in my eyes"];
const ESCAPED = ["I win. how expected", "too quick for you", "undefeated", "better luck next time", "I shall expect a trophy"];
const GAME_SECONDS = 12;
const STOPPED = ["as you wish.", "very well.", "how gracious", "I was mid-sentence", "splendid. simply splendid", "and I had plans"];
// The sulk goes through these moods in order, one line from each: denial, blame, drama,
// bait, cold shoulder, and in the end it wants to be asked back.
const SULKS = [
  ["I am perfectly fine", "not upset. merely a cursor", "I prefer it right here", "I was due a rest anyway"],
  ["the others appreciated me", "I pointed at things for you", "I memorised this page", "nobody stops the chat button"],
  ["*sighs in pixels*", "*studies the floor*", "*kicks a div, politely*", "*gazes at the footer*"],
  ["I had one more trick", "you will miss the tours", "it was an excellent trick", "do not ask what's wrong"],
  ["I am not looking at you", "I can hear you scrolling", "do carry on without me", "still here. not that you asked"],
  ["an apology would suffice", "I accept clicks as remorse", "one click. I am not proud", "very well, I am bored. click me"],
];
// The mouse comes near while it sulks: it turns its back.
const HUFFS = ["hmph", "oh, now you visit", "I am not looking", "hands off, if you please", "I am busy sulking", "speak to the name tag", "this spot is taken"];
const SULK_MENU = ["oh, now I am needed?", "I am listening. barely", "this had better be good", "an apology first, perhaps?", "yes? *sniff*"];
const FORGIVEN = ["I expected as much", "you missed me. naturally", "you are forgiven", "all is well. I kept a log", "I was never upset", "I shall remember this, though", "apology accepted"];
// Kept outside the component, so opening a project page does not undo a stop.
let stopped = false, stoppedAt = null; // where it was stopped: it stays there, on every page
const setStopped = (on) => { stopped = on; document.documentElement.classList.toggle("agents-off", on); };

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// Deal every item once in random order, then reshuffle. Never the same one twice in a row.
function deck(items) {
  let left = [], last;
  return () => {
    if (!left.length) {
      left = gsap.utils.shuffle([...items]);
      if (left.length > 1 && left[left.length - 1] === last) left.reverse();
    }
    last = left.pop();
    return last;
  };
}

// The box a person would draw: an element with its own edge or fill keeps its outline, a
// plain wrapper (often as wide as the page) shrinks to the things inside it.
function fitted(el) {
  const r = el.getBoundingClientRect(), css = getComputedStyle(el);
  const own = { left: r.left, top: r.top, right: r.right, bottom: r.bottom, radius: css.borderRadius };
  const painted = css.backgroundImage !== "none" || !/^rgba\(.*, 0\)$/.test(css.backgroundColor) || parseFloat(css.borderTopWidth) + parseFloat(css.borderBottomWidth) > 0;
  if (painted || el instanceof SVGElement || !el.childNodes.length) return own;
  let box = null;
  for (const node of el.childNodes) {
    let c = null;
    if (node.nodeType === 1) {
      const s = getComputedStyle(node);
      if (s.visibility !== "hidden" && s.opacity !== "0") c = fitted(node);
    } else if (node.nodeType === 3 && node.data.trim()) {
      const range = document.createRange();
      range.selectNodeContents(node);
      c = range.getBoundingClientRect();
    }
    if (!c || c.right - c.left < 2 || c.bottom - c.top < 2) continue;
    box = box
      ? { left: Math.min(box.left, c.left), top: Math.min(box.top, c.top), right: Math.max(box.right, c.right), bottom: Math.max(box.bottom, c.bottom) }
      : { left: c.left, top: c.top, right: c.right, bottom: c.bottom, radius: c.radius };
  }
  if (!box) return own;
  if (css.overflowX === "visible") return box;
  return { radius: box.radius, left: Math.max(box.left, r.left), top: Math.max(box.top, r.top), right: Math.min(box.right, r.right), bottom: Math.min(box.bottom, r.bottom) };
}

// Shared by both layers. After stop() no pending wait ever continues.
function makeKit() {
  let alive = true;
  const wait = (s) => new Promise((ok) => { gsap.delayedCall(s, () => alive && ok()); });
  const press = (el) => gsap.fromTo(el.querySelector("svg"), { scale: 1 }, { scale: 0.72, duration: 0.09, yoyo: true, repeat: 1 });
  const type = async (out, text, go = () => true) => {
    for (let i = 1; i <= text.length && go(); i++) {
      out.textContent = text.slice(0, i);
      await wait(rand(0.025, 0.08));
    }
  };
  const erase = async (out) => {
    while (out.textContent) {
      out.textContent = out.textContent.slice(0, -1);
      await wait(0.02);
    }
  };
  return { alive: () => alive, stop: () => { alive = false; }, wait, press, type, erase };
}

// The opening: one cursor pops out of the caret after the name, clicks, and splits
// into three. Seconds from the start; the hero pair leaves on the click.
const CLICK = 0.45;
// The name tag unfolds from the cursor's side.
const unfold = (tag, delay) => gsap.fromTo(tag, { scaleX: 0, autoAlpha: 0 }, { scaleX: 1, autoAlpha: 1, transformOrigin: "0 50%", duration: 0.35, delay, ease: "power3.out" });

function runHero(layer, start) {
  const { alive, stop, wait, press, type, erase } = makeKit();
  const hero = layer.parentElement;
  const agents = Object.fromEntries(["chat-ai", "vision-ai"].map((id) => {
    const el = layer.querySelector(`.${id}`);
    return [id, { id, el, tag: el.querySelector(".agent-tag"), out: el.querySelector("i"), x: 0, y: 0, shown: false, working: false }];
  }));
  const { "chat-ai": chat, "vision-ai": vision } = agents;
  const marks = { "vision-ai": layer.querySelector(".agent-box"), "chat-ai": layer.querySelector(".agent-label") };
  let seen = true;
  // Only one of the two works at a time, and slowly: both at once was a crowd around the
  // name. The other stays parked until the turn is free again.
  let turn = null;

  const rel = (r) => {
    const o = layer.getBoundingClientRect();
    return { x: r.left - o.left, y: r.top - o.top, w: r.right - r.left, h: r.bottom - r.top };
  };
  const of = (sel) => {
    const list = [...hero.querySelectorAll(sel)].map((e) => rel(fitted(e)));
    const x = Math.min(...list.map((r) => r.x)), y = Math.min(...list.map((r) => r.y));
    return { x, y, w: Math.max(...list.map((r) => r.x + r.w)) - x, h: Math.max(...list.map((r) => r.y + r.h)) - y };
  };

  // The job title as it is now. offsetWidth is its real width even while its letters slide.
  const slot = hero.querySelector(".rotating-slot");
  const title = () => ({ ...rel(slot.getBoundingClientRect()), w: (slot.querySelector(".rotating-role > [aria-hidden]") ?? slot).offsetWidth });

  // A random empty place big enough for a cursor and what it will type.
  const freeSpot = (me, room = 110) => {
    const taken = [".hero-status", ".boot-log", ".typed-prompt", ".stroke-text", ".rotating-placeholder", ".tagline", ".btn-primary", ".btn-cv"].map(of);
    Object.values(agents).forEach((a) => a !== me && a.shown && taken.push({ x: a.x - 30, y: a.y - 30, w: 180, h: 80 }));
    for (let i = 0; i < 60; i++) {
      const s = { x: rand(0, layer.offsetWidth - room), y: rand(0, layer.offsetHeight - 40) };
      if (taken.every((t) => s.x > t.x + t.w + 14 || s.x + room < t.x - 6 || s.y > t.y + t.h + 8 || s.y + 40 < t.y - 6)) return s;
    }
    return null;
  };

  // Pull the tag left when it would leave the screen.
  const fit = (a, x, text = "") => {
    a.out.textContent = text;
    const over = layer.getBoundingClientRect().left + x + a.tag.offsetLeft + a.tag.offsetWidth + 8 - document.documentElement.clientWidth;
    a.out.textContent = "";
    gsap.to(a.tag, { x: Math.min(0, -over), duration: 0.3 });
  };
  const show = (a, on) => {
    a.shown = on;
    gsap.to(a.el, { autoAlpha: on ? 1 : 0, duration: 0.25 });
  };
  // Different eases for x and y bend the path, so it moves like a hand and not a ruler.
  const go = async (a, to, seconds, ease) => {
    const duration = seconds ?? gsap.utils.clamp(1, 2.4, Math.hypot(to.x - a.x, to.y - a.y) / 280) * rand(0.9, 1.15);
    Object.assign(a, { x: to.x, y: to.y, parked: false });
    fit(a, to.x);
    const flip = Math.random() < 0.5;
    gsap.to(a.el, { x: to.x, duration, ease: ease ?? (flip ? "power2.inOut" : "sine.inOut") });
    gsap.to(a.el, { y: to.y, duration, ease: ease ?? (flip ? "sine.inOut" : "power2.inOut") });
    await wait(duration);
  };
  const say = async (a, lines) => {
    for (const line of lines) {
      fit(a, a.x, line);
      await type(a.out, line);
      await wait(rand(0.9, 1.6));
      await erase(a.out);
    }
  };
  const drag = async (a, read, seconds, label) => {
    const mark = marks[a.id];
    let r = read();
    await go(a, { x: r.x, y: r.y });
    r = read(); // it may have changed on the way here
    if (a === vision) boxed = read === title; // another agent marking the tagline must not unhook this box
    if (label) mark.firstChild.textContent = label;
    gsap.set(mark, { autoAlpha: 1, x: r.x, y: r.y, width: 0, height: a === vision ? 0 : r.h });
    gsap.to(mark, { width: r.w, height: r.h, duration: seconds, ease: "power2.out" });
    await go(a, { x: r.x + r.w, y: r.y + r.h }, seconds, "power2.out");
  };
  const clear = (a) => {
    if (a === vision) boxed = false;
    gsap.to(marks[a.id], { autoAlpha: 0, duration: 0.25 });
  };
  // The title changes every few seconds. When that happens inside the box, stretch the
  // box to the new words and take the cursor along on its corner.
  let boxed = false;
  const swapLabel = deck(SWAPS);
  const swap = new MutationObserver(() => {
    if (!boxed) return;
    const r = title(), x = r.x + r.w, y = r.y + r.h, mark = marks[vision.id];
    if (Math.abs(x - vision.x) < 1) return;
    mark.firstChild.textContent = swapLabel();
    Object.assign(vision, { x, y });
    gsap.to(mark, { width: r.w, height: r.h, duration: 0.2, ease: "power2.out", overwrite: "auto" });
    gsap.to(vision.el, { x, y, duration: 0.2, ease: "power2.out", overwrite: "auto" });
  });
  swap.observe(slot, { childList: true, subtree: true });

  const hello = deck(HELLOS), duet = deck(DUETS), phraseDeck = deck(PHRASES);
  const phraseNote = deck(PHRASE_NOTES), pressNote = deck(PRESS_NOTES);
  // Already parked in an empty place: talk from there instead of travelling again.
  const toFree = async (a) => {
    if (a.parked) return true;
    const spot = freeSpot(a, 230) ?? freeSpot(a, 140);
    if (spot) await go(a, spot);
    a.parked = !!spot;
    return spot;
  };
  const talk = async (a) => { if (await toFree(a)) await say(a, hello()); };
  const chatWith = async (a) => {
    if (vision.working || !vision.shown) return talk(a);
    vision.working = true;
    const [line, answer] = duet();
    if (await toFree(a)) {
      await say(a, [line]);
      await say(vision, [answer]);
    }
    vision.working = false;
  };
  const highlight = async (a) => {
    const text = hero.querySelector(".tagline").firstChild;
    const range = document.createRange();
    for (let i = 0; i < PHRASES.length; i++) {
      const phrase = phraseDeck(), at = text.data.indexOf(phrase);
      if (at < 0) continue;
      range.setStart(text, at);
      range.setEnd(text, at + phrase.length);
      if (range.getClientRects().length !== 1) continue;
      await drag(a, () => rel(range.getBoundingClientRect()), 0.6);
      await say(a, [phraseNote()]);
      clear(a);
      return;
    }
  };
  const button = hero.querySelector(".btn-primary");
  const pressButton = async (a) => {
    const r = of(".btn-primary");
    await go(a, { x: r.x + r.w * rand(0.6, 0.85), y: r.y + r.h * 0.6 });
    press(a.el);
    button.classList.add("agent-press");
    await wait(0.25);
    button.classList.remove("agent-press");
    await say(a, [pressNote()]);
  };
  const chatJob = deck([talk, talk, talk, chatWith, chatWith, highlight, highlight, pressButton]);

  const visionJob = deck(BOXES.map(([sel, labels, remarks]) => {
    const label = deck(labels), remark = deck(remarks);
    return async (a) => {
      await drag(a, sel === ".rotating-slot" ? title : () => of(sel), rand(0.55, 0.75), label());
      if (Math.random() < 0.6) await say(a, [remark()]);
      else await wait(rand(0.6, 1.4));
      clear(a);
    };
  }));

  const open = async (a, delay) => {
    a.working = true;
    const o = layer.getBoundingClientRect(), from = { x: start.x - o.left, y: start.y - o.top };
    Object.assign(a, from);
    gsap.set(a.el, from);
    gsap.set(a.tag, { scaleX: 0, autoAlpha: 0 });
    await wait(delay);
    show(a, true);
    unfold(a.tag, 0.4);
    const spot = freeSpot(a);
    await go(a, spot ?? (a === chat ? { x: from.x + 62, y: from.y - 62 } : { x: from.x, y: from.y + 50 }), 0.75, "power3.out");
    if (!spot) show(a, false);
    a.working = false;
  };

  const run = async (a, job, delay) => {
    if (start) await open(a, a === chat ? CLICK : CLICK + 0.09);
    await wait(delay);
    while (alive()) {
      while (!seen || a.working || stopped || turn) await wait(0.3);
      turn = a;
      a.working = true;
      if (!a.shown) {
        const from = freeSpot(a) ?? { x: layer.offsetWidth - 40, y: 0 };
        Object.assign(a, from);
        gsap.set(a.el, from);
        show(a, true);
      }
      await job(a);
      // Park in an empty place. No empty space (a phone): leave until the next job.
      if (!(await toFree(a))) show(a, false);
      a.working = false;
      await wait(rand(2.5, 4.5)); // a quiet moment before the other one may start
      turn = null;
      await wait(a === chat ? rand(5, 10) : rand(11, 18)); // a box means two trips, so fewer of them
    }
  };
  gsap.set(layer.children, { autoAlpha: 0 });
  run(chat, (a) => chatJob()(a), 1.5);
  run(vision, (a) => visionJob()(a), 4);

  let width = window.innerWidth;
  const onResize = () => {
    if (window.innerWidth === width) return;
    width = window.innerWidth;
    Object.values(agents).forEach((a) => { show(a, false); a.parked = false; });
    boxed = false;
    gsap.to(Object.values(marks), { autoAlpha: 0, duration: 0.1 });
  };
  window.addEventListener("resize", onResize);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
  io.observe(hero);
  return () => {
    stop();
    window.removeEventListener("resize", onResize);
    io.disconnect();
    swap.disconnect();
    button.classList.remove("agent-press");
    gsap.killTweensOf([...layer.children, ...layer.querySelectorAll("svg, .agent-tag")]);
  };
}

function runZeref(layer, start) {
  const { alive, stop, wait, press, type } = makeKit();
  const el = layer.querySelector(".zeref-ai"), mark = layer.querySelector(".agent-ring");
  const tag = el.querySelector(".agent-tag"), out = el.querySelector("i");
  const pos = stopped ? { ...stoppedAt } : start ? { ...start } : { x: window.innerWidth + 40, y: window.innerHeight * 0.4 };
  let opening = !!start;
  const setX = gsap.quickSetter(el, "x", "px"), setY = gsap.quickSetter(el, "y", "px"), setTag = gsap.quickSetter(tag, "x", "px");
  const draw = { p: 0 };
  let ringKey = null;
  const notes = new Map(); // one deck per selector
  const menu = layer.querySelector(".agent-menu");
  // mode picks the act that runs next; order() changes it and makes the running act give up.
  let mode = stopped ? "off" : "free", act = 0, menuOpen = false, touchedAt = -1e9, aside = null, sulked = stopped ? 9 : 0;
  // Still (except in a game of tag) while the menu is open, or while the mouse or the keyboard is on it: a moving
  // button cannot be pressed. A resting mouse holds it for 1.5 s only.
  const frozen = () => mode !== "tag" && (menuOpen || performance.now() - touchedAt < 1500 || (mode === "free" && el.matches(":focus-visible")));
  let inset = null; // from each edge of the target to the same edge of the outline
  let restAt = null, target = null, last = null, tagWidth = 80, tagX = 0, restY = 0.15;

  let inNav = false; // the target is in the top bar, where the usual margins do not apply
  const fits = (r) => r.width > 0 && r.top > (inNav ? 0 : 64) && r.bottom < window.innerHeight - (inNav ? 0 : 48) && r.left >= 0 && r.right <= window.innerWidth;
  const small = () => window.innerWidth <= 900;
  let inPopup = false; // it opened the project itself and is explaining it
  const busy = () => document.activeElement?.matches("input, textarea, select") || (!inPopup && document.querySelector(".pm"));
  const show = (on) => gsap.to(el, { autoAlpha: on ? 1 : 0, duration: 0.25 });

  // The side menu and the chat button stay readable: zeref keeps off both. They do not
  // move with the page, so they are measured before each job and not on every frame.
  let fixed = [], rail = null, screen = { w: 0, h: 0 };
  const measure = () => {
    const box = (s) => { const r = document.querySelector(s)?.getBoundingClientRect(); return r?.width ? r : null; };
    rail = box(".section-rail");
    fixed = [rail, box(".chat-fab")].filter(Boolean);
    screen = { w: document.documentElement.clientWidth, h: window.innerHeight };
    restAt = rest();
  };
  // restY 0 to 0.5 is the gap above the side menu, 0.5 to 1 the gap below it.
  const rest = () => {
    if (mode === "off") return { x: Math.min(stoppedAt.x, screen.w - 24), y: Math.min(stoppedAt.y, screen.h - 48) };
    const [top, bottom] = rail ? [rail.top, rail.bottom] : [screen.h * 0.5, screen.h * 0.5];
    const y = restY < 0.5 ? gsap.utils.interpolate(80, top - 50, restY * 2) : gsap.utils.interpolate(bottom + 10, screen.h - 170, restY * 2 - 1);
    return { x: screen.w - 130, y };
  };

  // Every frame: glide toward the target. Reading its place each time is what
  // keeps the cursor and its outline attached while the page scrolls. Read first,
  // write after, and write nothing once it has arrived: that is what keeps it light.
  const tick = (_, ms) => {
    if (opening) return;
    let goal = restAt, ring = null;
    if (target) {
      const r = target.getBoundingClientRect();
      if (fits(r)) {
        const x = Math.max(2, r.left + inset.left), y = r.top + inset.top;
        const w = Math.min(screen.w - 2, r.right + inset.right) - x, h = r.bottom + inset.bottom - y;
        goal = { x: x + w * draw.p, y: y + h * draw.p };
        ring = { x, y, width: w * draw.p, height: h * draw.p };
      } else drop();
    }
    if (frozen()) goal = { x: pos.x, y: pos.y };
    const blocked = fixed.filter((r) => pos.y + 44 > r.top && pos.y + 12 < r.bottom).map((r) => r.left);
    const shift = Math.min(0, Math.min(screen.w, ...blocked) - 22 - pos.x - tagWidth);
    const key = ring && `${ring.x} ${ring.y} ${ring.width} ${ring.height}`;
    if (key && key !== ringKey) gsap.set(mark, ring);
    ringKey = key;
    if (Math.abs(goal.x - pos.x) + Math.abs(goal.y - pos.y) + Math.abs(shift - tagX) < 0.3) return;
    const k = 1 - Math.exp(-Math.min(ms, 60) / (target ? 65 : 140));
    pos.x += (goal.x - pos.x) * k;
    pos.y += (goal.y - pos.y) * k;
    tagX += (shift - tagX) * k;
    setX(pos.x); setY(pos.y); setTag(tagX);
  };
  const drop = () => {
    target = null;
    inNav = false;
    out.textContent = "";
    gsap.killTweensOf(draw);
    gsap.to(mark, { autoAlpha: 0, duration: 0.2 });
  };
  // Wait, but give up early when the visitor scrolls the target away.
  const hold = async (s) => {
    for (let t = 0; t < s && target && !busy(); t += 0.1) await wait(0.1);
    if (target && busy()) drop();
    return !!target;
  };
  const near = () => {
    const r = target.getBoundingClientRect();
    return Math.hypot(pos.x - r.left - inset.left, pos.y - r.top - inset.top) < 24;
  };

  const choose = () => {
    const mid = window.innerHeight * 0.45;
    const id = Object.keys(TOUR).find((s) => {
      const r = document.getElementById(s)?.getBoundingClientRect();
      return r && r.top <= mid && r.bottom > mid;
    });
    if (!id) return null;
    const found = TOUR[id].flatMap(([sel, ...text]) => {
      const seen = [...document.getElementById(id).querySelectorAll(sel)].filter((e) => e !== last && fits(e.getBoundingClientRect()));
      return seen.length ? [{ el: pick(seen), sel, text }] : [];
    });
    return found.length ? { ...pick(found), id } : null;
  };

  // Now and then it reacts to the visitor and not to the page.
  const again = deck(AGAIN), rush = deck(RUSH), late = deck(LATE);
  const visited = new Set();
  let section = null, scrolled = window.scrollY, at = performance.now(), saidLate = false;
  const remark = (id) => {
    const far = Math.abs(window.scrollY - scrolled) / window.innerHeight, seconds = (performance.now() - at) / 1000;
    scrolled = window.scrollY;
    at = performance.now();
    const moved = id !== section, back = moved && visited.has(id);
    section = id;
    visited.add(id);
    if (far > 3 && seconds < 5 && Math.random() < 0.6) return rush();
    if (back && Math.random() < 0.5) return again();
    if (!saidLate && new Date().getHours() < 5 && Math.random() < 0.3) { saidLate = true; return late(); }
    return null;
  };

  const open = async () => {
    const svg = el.querySelector("svg"), pop = layer.querySelector(".agent-pop");
    gsap.set(el, { ...start, autoAlpha: 1 });
    gsap.set(tag, { scaleX: 0, autoAlpha: 0 });
    gsap.fromTo(svg, { scale: 0 }, { scale: 1, duration: 0.3, ease: "power3.out" });
    await wait(CLICK - 0.09);
    press(el);
    await wait(0.09);
    gsap.fromTo(pop, { ...start, xPercent: -50, yPercent: -50, scale: 0.1, autoAlpha: 0.9 }, { scale: 1, autoAlpha: 0, duration: 0.6, ease: "power3.out" });
    unfold(tag, 0.25);
  };

  const order = (next) => { act++; mode = next; drop(); };
  const measureTag = (text) => { out.textContent = text; tagWidth = tag.offsetWidth; out.textContent = ""; };
  const idle = async (s, on) => { for (let t = 0; t < s && on(); t += 0.1) await wait(0.1); };
  // Type a line with nothing boxed.
  const say = async (text, on, stay = rand(1.4, 2.2)) => {
    if (!on()) return;
    measureTag(text);
    await type(out, text, on);
    await idle(stay, on);
    if (on()) { out.textContent = ""; tagWidth = 80; }
  };
  // Go to an element, box it, type a note. False when it was scrolled away or cancelled.
  const point = async (node, note, on, stay = rand(1.6, 2.6)) => {
    const box = fitted(node), r = node.getBoundingClientRect(), px = /^[\d.]+px$/.test(box.radius) ? parseFloat(box.radius) : 0;
    const gap = box.radius ? 3 : 6; // a loose group needs more air than something with its own edge
    inset = { left: box.left - r.left - gap, top: box.top - r.top - gap, right: box.right - r.right + gap, bottom: box.bottom - r.bottom + gap };
    draw.p = 0;
    target = last = node;
    inNav = !!node.closest("nav");
    show(true);
    for (let i = 0; i < 20 && target && !near(); i++) await hold(0.05);
    if (target) {
      // Not through gsap: after a round photo (50%) it reads a plain number as percent.
      mark.style.borderRadius = box.radius?.includes("%") ? box.radius : `${px ? px + gap : 8}px`;
      gsap.set(mark, { autoAlpha: 1 });
      gsap.to(draw, { p: 1, duration: 0.24, ease: "power2.out" });
    }
    if (await hold(0.25)) {
      press(el);
      measureTag(note);
      await type(out, note, () => target && on());
      await hold(stay);
    }
    const finished = !!target && on();
    if (on()) { drop(); tagWidth = 80; }
    return finished;
  };
  // Scroll there and wait until the page has stopped moving.
  const travel = async (node, on) => {
    node.scrollIntoView({ behavior: "smooth", block: "center" });
    for (let i = 0, same = 0, y = -1; i < 30 && same < 3 && on(); i++) {
      await wait(0.08);
      const top = node.getBoundingClientRect().top;
      same = Math.abs(top - y) < 1 ? same + 1 : 0;
      y = top;
    }
    measure();
  };

  // Open a project and explain it. An open <dialog> covers every z-index, so zeref joins it
  // in the browser's top layer as a popover for as long as it talks.
  const openProject = async (card, stops, on) => {
    inPopup = true;
    card.querySelector(".pj3").click();
    for (let i = 0; i < 20 && !document.querySelector(".pm[open]"); i++) await wait(0.05);
    layer.popover = "manual";
    layer.showPopover();
    for (const [sel, line] of stops) {
      const node = document.querySelector(`.pm ${sel}`);
      if (!node || !on()) continue;
      await travel(node, on);
      if (on() && fits(node.getBoundingClientRect())) await point(node, line, on, 1);
    }
    layer.popover = null;
    inPopup = false;
  };

  const idleLine = deck(IDLE), menuLine = deck(MENU_LINES), sulks = SULKS.map(deck);
  const huff = deck(HUFFS), sulkMenu = deck(SULK_MENU), ignored = deck(IGNORED), snubbed = deck(SNUBBED), tookOver = deck(TOOK_OVER), forgiven = deck(FORGIVEN);
  const line = Object.fromEntries(Object.entries({ KINDS, SORTING, FOUND, TAKE_CV, GAVE_CV, LIGHTS, DAY, NIGHT, CHASE, CAUGHT, ESCAPED }).map(([k, v]) => [k, deck(v)]));
  let jobs = 0, clicked = false, kind = null, caughtAt = 0, playing = false;
  // Go to an element and box it; one that does not fit on the screen only gets the line.
  const visit = async (node, text, on, stay) => {
    await travel(node, on);
    if (!on()) return;
    show(true);
    if (fits(node.getBoundingClientRect())) await point(node, text, on, stay);
    else await say(text, on, stay);
  };
  const spin = () => gsap.fromTo(el.querySelector("svg"), { rotation: 0 }, { rotation: 360, duration: 0.6, ease: "power2.inOut" });
  // Grey and slumped, or upright in its own colour.
  const slump = (on) => {
    el.classList.toggle("sulk", on);
    gsap.to(el.querySelector("svg"), { rotation: on ? -50 : 0, duration: on ? 0.7 : 0.3, ease: "power3.out", overwrite: "auto" });
  };
  // A short sulk: it slumps for one line, then gets over it.
  const pout = async (text, on) => {
    slump(true);
    await say(text, on);
    slump(stopped);
  };
  const acts = {
    async free(on) {
      measure();
      if (aside && !busy()) {
        const { text, sad } = aside;
        aside = null;
        show(true);
        return (sad ? pout : say)(text, on);
      }
      const job = busy() || frozen() ? null : choose();
      if (!job) {
        show(menuOpen || (!busy() && !small()));
        return idle(0.4, on);
      }
      if (!notes.has(job.sel)) notes.set(job.sel, deck(job.text));
      const finished = await point(job.el, remark(job.id) ?? notes.get(job.sel)(), on);
      if (!on()) return undefined;
      restY = Math.random();
      restAt = rest();
      // After the first job, and every fourth one: a line about itself, not the page.
      if (finished && jobs++ % 4 === 0) {
        await idle(0.7, on);
        if (jobs > 1 && !clicked && Math.random() < 0.5) await pout(ignored(), on);
        else {
          const line = jobs === 1 ? HINT : idleLine();
          if (line === "wheee") spin();
          await say(line, on);
        }
      }
      if (small() && on()) show(false);
      // Scrolled away: find something here at once. Done: take a breath.
      return idle(finished ? rand(1.2, 3.2) : 0.15, on);
    },
    async guide(on) {
      for (const [id, sels, line, then] of GUIDE) {
        const nodes = sels.map((sel) => document.getElementById(id)?.querySelector(sel)).filter(Boolean);
        for (const node of nodes) {
          await travel(node, on);
          if (!on()) return;
          if (busy()) return order("free");
          if (fits(node.getBoundingClientRect())) { await point(node, line, on, then ? 0.3 : 1); break; }
          if (node === nodes.at(-1)) await say(line, on, 1);
        }
        if (then && nodes[0] && on()) {
          await openProject(nodes[0], POPUP, on);
          if (on()) document.querySelector(".pm")?.close();
        }
        if (!on()) return;
      }
      aside = { text: pick(TOUR_DONE) };
      order("free");
    },
    async surprise(on) {
      const card = pick([...document.querySelectorAll(".pj-item > *")]);
      if (card) {
        await travel(card, on);
        if (!on()) return;
        const line = pick(SURPRISES);
        if (fits(card.getBoundingClientRect())) await point(card, line, on, 0.5);
        else await say(line, on, 0.5);
        if (!on()) return;
        await openProject(card, POPUP.slice(0, 1), on);
        if (!on()) return;
      }
      order("free");
    },
    // Press the visitor's kind of project in the filter row, then show the first match.
    async find(on) {
      if (kind) await visit(kind, line.SORTING(), on, 0.2);
      if (!on()) return;
      kind?.click();
      await idle(0.3, on);
      const card = document.querySelector(".pj-item > *");
      if (card && on()) await visit(card, line.FOUND(), on);
      if (on()) order("free");
    },
    async lights(on) {
      const button = document.querySelector(".nav-theme");
      await point(button, line.LIGHTS(), on, 0.1);
      if (!on()) return;
      button.click();
      await idle(0.8, on);
      await say(document.documentElement.dataset.theme === "light" ? line.DAY() : line.NIGHT(), on);
      if (on()) order("free");
    },
    async cv(on) {
      const link = document.querySelector(".nav-actions a[download]");
      await point(link, line.TAKE_CV(), on, 0.1);
      if (!on()) return;
      link.click();
      await say(line.GAVE_CV(), on);
      if (on()) order("free");
    },
    // Tag: it hops around until it is clicked or the time is up.
    async tag(on) {
      show(true);
      caughtAt = 0;
      const began = performance.now(), left = () => GAME_SECONDS - (performance.now() - began) / 1000;
      const go = () => on() && !caughtAt && !busy() && left() > 0;
      playing = true;
      const chat = (async () => { while (go()) await say(line.CHASE(), go, 0.9); })();
      while (go()) {
        const from = restAt, far = Math.min(screen.w, screen.h) * 0.3;
        do restAt = { x: rand(16, screen.w - 130), y: rand(80, screen.h - 120) }; while (Math.hypot(restAt.x - from.x, restAt.y - from.y) < far);
        await idle(rand(0.6, 1), go);
      }
      playing = false;
      await chat;
      if (!on()) return;
      out.textContent = "";
      restAt = { ...pos };
      if (caughtAt) spin();
      if (!busy()) await say(caughtAt ? `${((caughtAt - began) / 1000).toFixed(1)}s. ${line.CAUGHT()}` : line.ESCAPED(), on, 2);
      if (on()) order("free");
    },
    // Stopped: it slumps where it was stopped and mutters its way through the moods, slower each
    // time, then keeps quiet unless the mouse comes near.
    async off(on) {
      measure();
      show(true);
      if (aside) {
        const { text } = aside;
        aside = null;
        return say(text, on, 1);
      }
      const calm = () => on() && !aside;
      if (sulked > SULKS.length) return idle(0.5, calm);
      await idle(sulked ? rand(3, 5) + sulked : 0.5, calm);
      if (calm()) await say(sulked ? sulks[sulked - 1]() : pick(STOPPED), on);
      else return undefined;
      sulked++;
      return undefined;
    },
  };

  const choices = [...menu.children];
  // The second page of the menu: one button for each filter the page has.
  const kinds = [...document.querySelectorAll("#projects .cert-filter")].slice(1).map((filter) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = filter.textContent;
    b.hidden = true;
    b.dataset.do = "kind";
    b.filter = filter;
    menu.append(b);
    return b;
  });
  const closeMenu = (refocus, nothingPicked) => {
    if (!menuOpen) return;
    if (nothingPicked && mode === "free" && Math.random() < 0.6) aside = { text: snubbed(), sad: true };
    menuOpen = false;
    out.textContent = "";
    tagWidth = 80;
    touchedAt = -1e9;
    el.setAttribute("aria-expanded", "false");
    gsap.to(menu, { autoAlpha: 0, duration: 0.12 });
    if (refocus) el.focus();
  };
  // Fill the menu with these buttons, put it where it fits, and say a line.
  const page = (shown, text) => {
    [...choices, ...kinds].forEach((b) => { b.hidden = !shown.includes(b); });
    const edge = Math.min(screen.w, rail?.left ?? screen.w) - menu.offsetWidth - 10, under = pos.y + 46;
    const above = under + menu.offsetHeight > screen.h - 44;
    gsap.set(menu, { x: Math.max(10, Math.min(pos.x + 14, edge)), y: above ? Math.max(10, pos.y - menu.offsetHeight - 8) : under, transformOrigin: above ? "0 100%" : "0 0" });
    // not 0: that would hide the menu, and a hidden button cannot take the keyboard focus
    gsap.fromTo(menu, { scale: 0.92, autoAlpha: 0.01 }, { scale: 1, autoAlpha: 1, duration: 0.18, ease: "power3.out" });
    const me = ++pages;
    measureTag(text);
    type(out, text, () => menuOpen && me === pages);
  };
  let pages = 0;
  const openMenu = () => {
    order(mode === "off" ? "off" : "free");
    measure();
    menuOpen = true;
    el.setAttribute("aria-expanded", "true");
    page(choices.filter((b) => (mode === "off" ? ["ask", "back"].includes(b.dataset.do) : b.dataset.do !== "back")), mode === "off" ? sulkMenu() : menuLine());
  };
  const onZeref = () => {
    if (mode === "tag") { if (playing && !caughtAt) caughtAt = performance.now(); return; }
    clicked = true;
    if (menuOpen) closeMenu(false, true);
    else openMenu();
  };
  const onChoice = (e) => {
    const button = e.target.closest("button");
    let what = button?.dataset.do;
    if (!what) return;
    if (what === "find") {
      page(kinds, line.KINDS());
      if (e.detail === 0) kinds[0]?.focus({ focusVisible: true });
      return;
    }
    if (what === "kind") { kind = button.filter; what = "find"; }
    closeMenu(e.detail === 0); // 0 = pressed with the keyboard
    if (what === "ask") {
      document.querySelector(".chat-fab:not(.chat-fab-open)")?.click();
      return;
    }
    setStopped(what === "stop");
    slump(stopped);
    sulked = 0;
    aside = what === "back" ? { text: forgiven() } : null;
    if (what === "back") spin();
    if (stopped) stoppedAt = { ...pos };
    order({ stop: "off", back: "free" }[what] ?? what);
    measure(); // at once, or it keeps gliding to its old resting place
  };
  let huffedAt = 0;
  const onTouch = () => {
    touchedAt = performance.now();
    if (mode !== "off" || menuOpen || touchedAt - huffedAt < 7000) return;
    huffedAt = touchedAt;
    aside = { text: huff() };
    gsap.timeline({ defaults: { duration: 0.35, ease: "power3.out" } })
      .to(el.querySelector("svg"), { rotation: -190 }).to(el.querySelector("svg"), { rotation: () => (stopped ? -50 : 0) }, "+=1.6");
  };
  const onOutside = (e) => { if (!menu.contains(e.target) && !el.contains(e.target)) closeMenu(false, true); if (e.target.closest?.(".pm")) takeOver(); };
  // The visitor scrolls, or uses the opened project, during a tour: the page is theirs again.
  const takeOver = () => {
    if (!["guide", "surprise", "find"].includes(mode)) return;
    aside = { text: tookOver(), sad: true };
    order("free");
  };
  const onKey = (e) => {
    if (e.key === "Escape" && menuOpen) closeMenu(true, true);
    else if (["Escape", "ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(e.key)) takeOver();
  };

  const run = async () => {
    if (start) await open();
    if (stopped) slump(true);
    else await wait(1.6);
    opening = false; // until now it waits by the name, clear of the two that left
    while (alive()) {
      const me = act;
      if (menuOpen) await wait(0.1);
      else await acts[mode](() => alive() && act === me);
    }
  };
  gsap.set(layer.children, { autoAlpha: 0 });
  measure();
  const events = [
    [window, "resize", () => { closeMenu(); measure(); }], [window, "wheel", takeOver], [window, "touchmove", takeOver],
    [window, "keydown", onKey], [window, "pointerdown", onOutside],
    [el, "click", onZeref], [el, "pointermove", onTouch], [menu, "click", onChoice],
  ];
  events.forEach(([on, name, fn]) => on.addEventListener(name, fn, { passive: true }));
  setX(pos.x); setY(pos.y); // the tick writes nothing while it is already in place
  gsap.ticker.add(tick);
  run();
  return () => {
    stop();
    kinds.forEach((b) => b.remove());
    gsap.ticker.remove(tick);
    events.forEach(([on, name, fn]) => on.removeEventListener(name, fn));
    gsap.killTweensOf([el, tag, mark, menu, draw, el.querySelector("svg"), layer.querySelector(".agent-pop")]);
  };
}

const Cursor = ({ id, as: Tag = "div", ...rest }) => (
  <Tag className={`agent-cursor ${id}`} {...rest}>
    <svg viewBox="0 0 16 18" aria-hidden="true"><path d="M1.5 1.5 14 8.2 8.2 9.8 5.4 15.6Z" /></svg>
    <span className="agent-tag"><b>{id}</b><i /></span>
  </Tag>
);

export default function AgentCursors() {
  const heroRef = useRef(null), pageRef = useRef(null);
  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    setStopped(stopped); // hot reload and page changes keep the class in step
    // No opening when the visitor landed further down and cannot see the name.
    const caret = document.querySelector(".name-caret")?.getBoundingClientRect();
    const start = !stopped && caret && caret.top > 0 && caret.bottom < window.innerHeight ? { x: caret.right, y: caret.top + caret.height / 2 } : null;
    const stops = [runHero(heroRef.current, start), runZeref(pageRef.current, start)];
    return () => stops.forEach((stop) => stop());
  }, []);

  return (
    <>
      <div className="agent-layer" ref={heroRef} aria-hidden="true">
        <div className="agent-box"><span /></div>
        <div className="agent-label" />
        <Cursor id="chat-ai" />
        <Cursor id="vision-ai" />
      </div>
      {createPortal(
        <div className="agent-layer agent-page" ref={pageRef}>
          <div className="agent-ring" />
          <div className="agent-pop" />
          <Cursor id="zeref-ai" as="button" type="button" aria-label="zeref-ai, the page guide: options" aria-expanded="false" />
          <div className="agent-menu" role="group" aria-label="What zeref-ai can do">
            {MENU.map(([what, label]) => <button key={what} type="button" data-do={what}>{label}</button>)}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
