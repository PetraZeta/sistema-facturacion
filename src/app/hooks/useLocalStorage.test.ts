import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage';

const KEY = 'test_key';

describe('useLocalStorage', () => {
  beforeEach(() => {
    localStorage.removeItem(KEY);
  });

  it('devuelve el valor inicial cuando no hay nada guardado', () => {
    const { result } = renderHook(() => useLocalStorage(KEY, []));
    expect(result.current[0]).toEqual([]);
  });

  it('devuelve el valor inicial cuando no hay nada guardado (objeto)', () => {
    const initial = { name: '', nif: '' };
    const { result } = renderHook(() => useLocalStorage(KEY, initial));
    expect(result.current[0]).toEqual(initial);
  });

  it('lee el valor guardado en localStorage al montar', () => {
    const stored = [1, 2, 3];
    localStorage.setItem(KEY, JSON.stringify(stored));
    const { result } = renderHook(() => useLocalStorage(KEY, []));
    expect(result.current[0]).toEqual(stored);
  });

  it('al llamar setValue con un valor, actualiza estado y localStorage', () => {
    const { result } = renderHook(() => useLocalStorage(KEY, []));
    act(() => {
      result.current[1]([1, 2, 3]);
    });
    expect(result.current[0]).toEqual([1, 2, 3]);
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual([1, 2, 3]);
  });

  it('setValue con función updater usa el valor actual', () => {
    localStorage.setItem(KEY, JSON.stringify(10));
    const { result } = renderHook(() => useLocalStorage(KEY, 0));
    expect(result.current[0]).toBe(10);
    act(() => {
      result.current[1]((prev: number) => prev + 5);
    });
    expect(result.current[0]).toBe(15);
    expect(JSON.parse(localStorage.getItem(KEY)!)).toBe(15);
  });

  it('persiste objetos correctamente', () => {
    const obj = { a: 1, b: 'x' };
    const { result } = renderHook(() => useLocalStorage(KEY, {}));
    act(() => {
      result.current[1](obj);
    });
    expect(result.current[0]).toEqual(obj);
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual(obj);
  });
});
