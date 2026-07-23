import pluginSecurity from "eslint-plugin-security";

export default [
  {
    ignores: ["node_modules/**", "tests/**"],
  },
  {
    files: ["**/*.js"],
    plugins: { security: pluginSecurity },
    rules: {
      "security/detect-eval-with-expression": "error",
      "security/detect-non-literal-fs-filename": "warn",
    },
  },
];