import createAssignmentCredentialFilter from "../../assignment-credential-filter.mjs";
import createPemCredentialFilter from "../../pem-credential-filter.mjs";
import createUrlCredentialFilter from "../../url-credential-filter.mjs";
import createRedactedStreamBuffer from "../stream/buffer.mjs";
export default function createRedactedTextStreamSession(
  policy,
  decoder,
  output,
  outputLimit,
  createBuffer = createRedactedStreamBuffer,
) {
  const urls = createUrlCredentialFilter();
  const pem = createPemCredentialFilter();
  const assignments = createAssignmentCredentialFilter();
  let suppressed = policy.suppressed;
  let finished = false;
  const streamBuffer = createBuffer({
    pendingLimit: policy.pendingLimit,
    bufferLimit: outputLimit,
    decoder,
    findSafeBoundary: policy.findSafeBoundary,
    trimSuffix: policy.trimSuffix,
    append: output.append,
    canContinue: () => !suppressed && output.canContinue(),
    suppress: () => {
      suppressed = true;
    },
  });
  return {
    push(chunk) {
      if (finished || suppressed) return "";
      const text = decoder.write(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      return streamBuffer.addText(assignments.push(urls.push(pem.push(text))));
    },
    finish() {
      if (finished) return "";
      finished = true;
      const tail = assignments.push(urls.push(pem.finish()) + urls.finish()) + assignments.finish();
      return (tail ? streamBuffer.addText(tail) : "") + streamBuffer.finish();
    },
    get suppressed() {
      return suppressed;
    },
  };
}
