import { describe, expect, it } from '@jest/globals';
import { setByDotNotation } from './dot-notation';

describe('setByDotNotation', () => {
  it('should correctly set value by dot notation', () => {
    const obj: any = {};
    const existingObj = { a: 1, b: { c: 2 } };

    // set to empty path
    setByDotNotation(obj, 'a.b', 3);
    expect(obj).toEqual({ a: { b: 3 } });

    // set to existing object in path
    setByDotNotation(obj, 'a.c', 4);
    expect(obj).toEqual({ a: { b: 3, c: 4 } });

    // set to new array
    setByDotNotation(obj, 'a.d.1', 5);
    expect(obj).toEqual({ a: { b: 3, c: 4, d: [undefined, 5] } });

    // set to existing array
    setByDotNotation(obj, 'a.d.0', 6);
    expect(obj).toEqual({ a: { b: 3, c: 4, d: [6, 5] } });

    // set existing value
    setByDotNotation(obj, 'a.c', 7);
    expect(obj).toEqual({ a: { b: 3, c: 7, d: [6, 5] } });

    // set new object inside array
    setByDotNotation(obj, 'a.d.2.x', 8);
    expect(obj).toEqual({ a: { b: 3, c: 7, d: [6, 5, { x: 8 }] } });

    // set new object inside existing object
    setByDotNotation(existingObj, 'b.e.f', 9);
    expect(existingObj).toEqual({ a: 1, b: { c: 2, e: { f: 9 } } });

    // set object inside existing object
    setByDotNotation(existingObj, 'b.e', { g: 10 });
    expect(existingObj).toEqual({ a: 1, b: { c: 2, e: { g: 10 } } });

    // set object inside existing object with merge
    setByDotNotation(existingObj, 'b.e', { h: 11 }, true);
    expect(existingObj).toEqual({ a: 1, b: { c: 2, e: { g: 10, h: 11 } } });

  });

  describe('prototype pollution protection', () => {
    it('should prevent __proto__ pollution via string path', () => {
      const obj: any = {};
      const result = setByDotNotation(obj, '__proto__.polluted', 'polluted');
      
      expect(result).toBeUndefined();
      expect((obj as any).polluted).toBeUndefined();
      expect(({} as any).polluted).toBeUndefined();
    });

    it('should prevent __proto__ pollution via array path', () => {
      const obj: any = {};
      const result = setByDotNotation(obj, ['__proto__', 'polluted'], 'polluted');
      
      expect(result).toBeUndefined();
      expect((obj as any).polluted).toBeUndefined();
      expect(({} as any).polluted).toBeUndefined();
    });

    it('should prevent constructor.prototype pollution via string path', () => {
      const obj: any = {};
      const result = setByDotNotation(obj, 'constructor.prototype.polluted', 'polluted');
      
      expect(result).toBeUndefined();
      expect((obj as any).polluted).toBeUndefined();
      expect(({} as any).polluted).toBeUndefined();
    });

    it('should prevent constructor.prototype pollution via array path', () => {
      const obj: any = {};
      const result = setByDotNotation(obj, ['constructor', 'prototype', 'polluted'], 'polluted');
      
      expect(result).toBeUndefined();
      expect((obj as any).polluted).toBeUndefined();
      expect(({} as any).polluted).toBeUndefined();
    });

    it('should prevent prototype pollution via string path', () => {
      const obj: any = {};
      const result = setByDotNotation(obj, 'prototype.polluted', 'polluted');
      
      expect(result).toBeUndefined();
    });

    it('should prevent prototype pollution via array path', () => {
      const obj: any = {};
      const result = setByDotNotation(obj, ['prototype', 'polluted'], 'polluted');
      
      expect(result).toBeUndefined();
    });

    it('should prevent nested dangerous paths', () => {
      const obj: any = {};
      
      // Test various combinations
      expect(setByDotNotation(obj, 'a.__proto__.polluted', 'value')).toBeUndefined();
      expect(setByDotNotation(obj, 'a.constructor.prototype.polluted', 'value')).toBeUndefined();
      expect(setByDotNotation(obj, ['a', '__proto__', 'polluted'], 'value')).toBeUndefined();
      expect(setByDotNotation(obj, ['a', 'constructor', 'prototype', 'polluted'], 'value')).toBeUndefined();
    });
  });

  describe('valid path handling', () => {
    it('should allow valid paths with similar substrings', () => {
      const obj: any = {};
      
      setByDotNotation(obj, 'myconstructor', 'is-ok');
      expect(obj.myconstructor).toBe('is-ok');

      setByDotNotation(obj, 'some_prototype_value', 'is-ok');
      expect(obj.some_prototype_value).toBe('is-ok');

      setByDotNotation(obj, 'proto_value', 'is-ok');
      expect(obj.proto_value).toBe('is-ok');

      setByDotNotation(obj, 'constructor_name', 'is-ok');
      expect(obj.constructor_name).toBe('is-ok');
    });

    it('should handle numeric keys correctly', () => {
      const obj: any = {};
      
      setByDotNotation(obj, 'array.0', 'first');
      expect(obj.array[0]).toBe('first');
      
      setByDotNotation(obj, ['array', 1], 'second');
      expect(obj.array[1]).toBe('second');
    });

    it('should handle empty and undefined paths', () => {
      const obj: any = {};
      
      expect(setByDotNotation(obj, '', 'value')).toBeUndefined();
      expect(setByDotNotation(obj, [], 'value')).toBeUndefined();
    });
  });
});
