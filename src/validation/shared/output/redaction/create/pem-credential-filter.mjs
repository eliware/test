const begin = "-----BEGIN ";
const endPattern = /-----END [A-Z0-9 ]{1,100}-----/u;
const maxEndLength = 114;

export default function createPemCredentialFilter() {
  let pending = "";
  let inside = false;
  function consume(text, final = false) {
    let input = pending + text;
    pending = "";
    let output = "";
    while (input) {
      if (inside) {
        const end = endPattern.exec(input);
        if (!end) {
          if (!final) pending = input.slice(-maxEndLength);
          break;
        }
        input = input.slice(end.index + end[0].length);
        inside = false;
        continue;
      }
      const start = input.indexOf(begin);
      if (start >= 0) {
        output += input.slice(0, start) + "[REDACTED]";
        input = input.slice(start + begin.length);
        inside = true;
        continue;
      }
      let retained = 0;
      if (!final)
        for (let length = 1; length < begin.length; length += 1)
          if (input.endsWith(begin.slice(0, length))) retained = length;
      output += input.slice(0, input.length - retained);
      pending = input.slice(input.length - retained);
      break;
    }
    return output;
  }
  return { push: (text) => consume(text), finish: () => consume("", true) };
}
