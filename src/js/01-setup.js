import * as T from 'three';
import { RoundedBoxGeometry as RB } from 'round';
import * as C from 'cannon';
const EXPO = 1.42,
  MOB = matchMedia('(pointer:coarse)').matches;
const $ = (s) => document.querySelector(s),
  R = (a = 1, b = 0) => b + Math.random() * (a - b),
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  G = 9.8;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let sd = 7;
const Q = (a = 1, b = 0) => {
  sd = (sd * 16807) % 2147483647;
  return b + (sd / 2147483647) * (a - b);
}; // 固定亂數：街景每次都一樣
