/** Typed CSS modules are supplied by Next in host applications. */
declare module '*.module.css' {
  const classes: Readonly<Record<string, string>>;
  export default classes;
}
