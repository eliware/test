export default function validateSkillBody(body, path) {
  const errors = [];
  if (!body.trim()) errors.push(`${path} requires Markdown instructions after the frontmatter.`);
  if (/\[TODO:[^\]]*\]/i.test(removeFencedCode(body)))
    errors.push(`${path} body must replace TODO placeholders.`);
  return errors;
}

function removeFencedCode(body) {
  return body.replace(/^\s*(```|~~~)[^\n]*\n[\s\S]*?^\s*\1\s*$/gm, "");
}
