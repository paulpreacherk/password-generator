const sets = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()_-+=?"
};
const $ = (id) => document.getElementById(id);

// Secure random number from 0 to max - 1
function random(max) {
  const limit = 2 ** 32 - (2 ** 32 % max); // keeps every result equally likely
  let n;
  do { n = crypto.getRandomValues(new Uint32Array(1))[0]; } while (n >= limit);
  return n % max;
}

const pick = (text) => text[random(text.length)];

function generate() {
  const chosen = Object.keys(sets).filter((id) => $(id).checked).map((id) => sets[id]);
  const length = Number($("length").value);
  $("size").textContent = length;

  if (!chosen.length) {
    $("password").textContent = $("strength").textContent = "";
    $("meter").value = 0;
    $("message").textContent = "Turn on at least one option.";
    return;
  }

  const all = chosen.join("");
  const chars = chosen.map(pick); // one from each chosen type
  while (chars.length < length) chars.push(pick(all));

  // Shuffle the characters
  for (let i = chars.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  $("password").textContent = chars.join("");

  // Strength estimate: longer length and more character types score higher
  const score = Math.min(100, Math.round(length * Math.log2(all.length)));
  $("meter").value = score;
  $("strength").textContent = score < 50 ? "Weak" : score < 70 ? "Good" : "Strong";
  $("message").textContent = "";
}

// Moves the slider by -1 or +1 (stepUp respects the min and max)
function changeLength(step) {
  $("length").stepUp(step);
  generate();
}

$("minus").onclick = () => changeLength(-1);
$("plus").onclick = () => changeLength(1);
$("refresh").onclick = generate;
$("length").oninput = generate;
Object.keys(sets).forEach((id) => ($(id).onchange = generate));

$("copy").onclick = async () => {
  const text = $("password").textContent;
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    $("message").textContent = "Copied! ✅";
  } catch {
    $("message").textContent = "Copy failed. Select the password and copy it.";
  }
};

generate(); // show a password when the page opens
