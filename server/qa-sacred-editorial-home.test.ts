import { describe,expect,it } from "vitest";
import { readFileSync,existsSync } from "node:fs";
const home=readFileSync("client/src/pages/PremiumUSHome.tsx","utf8");
const css=readFileSync("client/src/pages/PremiumUSHome.css","utf8");
describe("English Sacred Editorial homepage source contract",()=>{
 it("preserves the main chart route and accessible mobile navigation",()=>{
  expect(home).toContain('href={localePath("/calculate")}');
  expect(home).toContain('data-testid="hd-en-mobile-navigation"');
  expect(home).toContain('aria-labelledby="hd-editorial-title"');
  expect(home).toContain('href="#hd-editorial-how"');
  expect(home).toContain('id="hd-editorial-how"');
 });
 it("reuses existing local imagery for the five types",()=>{
  for(const name of ["generator","manifestor","projector","manifesting-generator","reflector"]){
   expect(home).toContain('slug:"'+name+'"');
   expect(existsSync("client/public/images/types/"+name+".webp")).toBe(true);
  }
  expect(existsSync("client/public/images/brand/marie-landing-v1.webp")).toBe(true);
  expect(home).toContain("Illustrative Bodygraph");
 });
 it("scopes editorial styles and handles compact widths and reduced motion",()=>{
  expect(css).toContain(".hd-editorial");
  expect(css).toContain("@media(max-width:700px)");
  expect(css).toContain("@media(prefers-reduced-motion:reduce)");
  expect(css).toContain("max-width:1600px");
 });
});
