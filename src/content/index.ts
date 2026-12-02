import { ChapterDef, compile } from '../engine/scene';
import { ch01 } from './ch01';
import { ch02 } from './ch02';
import { ch03 } from './ch03';
import { ch04 } from './ch04';
import { ch05, ch06 } from './ch05';
import { ch07, ch08 } from './ch07';
import { ch09, ch10 } from './ch09';
import { ch11, intro, outro } from './ch11';

export const CHAPTERS: ChapterDef[] = [intro, ch01, ch02, ch03, ch04, ch05, ch06, ch07, ch08, ch09, ch10, ch11, outro];
export const timeline = compile(CHAPTERS);
