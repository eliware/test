import { expect, test } from "@jest/globals";
import validateFooterCopy from "../../../../../src/checks/shared/E-0.1.0.1.3/validate-readme/footer-copy.mjs";

test("accepts exact Support and License section copy", () => {
  const support = `For help, questions, or to chat with the author and community, visit:\n\n[![Discord](https://eliware.org/logos/discord_96.png)](https://discord.gg/M6aTR9eTwN)[![eliware.org](https://eliware.org/logos/eliware_96.png)](https://discord.gg/M6aTR9eTwN)\n\n**[eliware.org on Discord](https://discord.gg/M6aTR9eTwN)**`;
  expect(
    validateFooterCopy(`## Support\n${support}\n## License\n[MIT © Eliware](LICENSE)`),
  ).toBeNull();
});

test("rejects changed Support and License copy", () => {
  expect(validateFooterCopy("## Support\nChanged\n## License\n[MIT](LICENSE)")).toContain(
    "License",
  );
  expect(validateFooterCopy("## Support\nChanged\n## License\n[MIT © Eliware](LICENSE)")).toContain(
    "Support",
  );
});
