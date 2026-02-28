import {
  StoreManager,
  setUser,
  logout,
  selectUser,
  selectUserId,
  selectUserName,
  selectIsAuthenticated,
  selectUserGreeting,
  selectFromStore,
  dispatchAction,
} from '../index';

// 👇 ВРЕМЕННЫЕ ТИПЫ ДЛЯ ТЕСТОВ (потом удалим)
interface TestState {
  user: {
    id: number | null;
    name: string;
    isAuthenticated: boolean;
  };
}

describe('StoreManager', () => {
  beforeEach(() => {
    StoreManager.destroy();
  });

  // ============= БАЗОВЫЕ ТЕСТЫ STOREMANAGER =============
  test('1. StoreManager должен быть undefined по умолчанию', () => {
    expect(StoreManager.isAvailable).toBe(false);
    expect(StoreManager.instance).toBeNull();
  });

  test('2. init() должен создавать store', () => {
    const store = StoreManager.init();

    expect(StoreManager.isAvailable).toBe(true);
    expect(store).toBeDefined();
    expect(StoreManager.instance).toBe(store);
  });

  test('3. init() не должен создавать второй store', () => {
    const store1 = StoreManager.init();
    const store2 = StoreManager.init();

    expect(store1).toBe(store2);
  });

  test('4. destroy() должен очищать store', () => {
    StoreManager.init();
    expect(StoreManager.isAvailable).toBe(true);

    StoreManager.destroy();
    expect(StoreManager.isAvailable).toBe(false);
    expect(StoreManager.instance).toBeNull();
  });

  test('5. Можно инициализировать снова после destroy', () => {
    const store1 = StoreManager.init();
    StoreManager.destroy();
    const store2 = StoreManager.init();

    expect(store1).not.toBe(store2);
    expect(StoreManager.isAvailable).toBe(true);
  });

  // ============= ТЕСТЫ ACTIONS =============
  test('6. setUser должен создавать action с правильным типом', () => {
    const action = setUser({ id: 1, name: 'Test' });

    expect(action).toEqual({
      type: 'user/setUser',
      payload: { id: 1, name: 'Test' },
    });
  });

  test('7. logout должен создавать action с правильным типом', () => {
    const action = logout();

    expect(action).toEqual({
      type: 'user/logout',
      payload: undefined,
    });
  });

  // ============= ТЕСТЫ СЕЛЕКТОРОВ =============
  test('8. Селекторы должны работать с состоянием', () => {
    const mockState: TestState = {
      user: {
        id: 42,
        name: 'Тест',
        isAuthenticated: true,
      },
    };

    expect(selectUser(mockState)).toEqual(mockState.user);
    expect(selectUserId(mockState)).toBe(42);
    expect(selectUserName(mockState)).toBe('Тест');
    expect(selectIsAuthenticated(mockState)).toBe(true);
    expect(selectUserGreeting(mockState)).toBe('Привет, Тест!');
  });

  test('9. Селекторы должны работать с пустым состоянием', () => {
    const mockState: TestState = {
      user: {
        id: null,
        name: '',
        isAuthenticated: false,
      },
    };

    expect(selectUserId(mockState)).toBeNull();
    expect(selectUserName(mockState)).toBe('');
    expect(selectIsAuthenticated(mockState)).toBe(false);
    expect(selectUserGreeting(mockState)).toBe('Привет, гость!');
  });

  // ============= ТЕСТЫ DISPATCH =============
  test('10. dispatch должен работать с инициализированным store', () => {
    StoreManager.init();

    const result = StoreManager.dispatch(setUser({ id: 1, name: 'Test' }));
    expect(result).toBe(true);
  });

  test('11. dispatch не должен падать без store', () => {
    StoreManager.destroy();

    expect(() => {
      StoreManager.dispatch(setUser({ id: 1, name: 'Test' }));
    }).not.toThrow();

    const result = StoreManager.dispatch(setUser({ id: 1, name: 'Test' }));
    expect(result).toBe(false);
  });

  // ============= ТЕСТЫ GETSTATE =============
  test('12. getState должен возвращать состояние после dispatch', () => {
    StoreManager.init();
    StoreManager.dispatch(setUser({ id: 1, name: 'Test' }));

    const state = StoreManager.getState();
    expect(state).toBeDefined();
    expect((state as any)?.user).toBeDefined();
  });

  test('13. getState должен возвращать undefined без store', () => {
    StoreManager.destroy();

    const state = StoreManager.getState();
    expect(state).toBeUndefined();
  });

  // ============= ТЕСТЫ SAFE UTILITIES =============
  test('14. selectFromStore должен возвращать undefined без store', () => {
    StoreManager.destroy();

    const user = selectFromStore(selectUser);
    expect(user).toBeUndefined();
  });

  test('15. selectFromStore должен работать с store', () => {
    StoreManager.init();
    StoreManager.dispatch(setUser({ id: 1, name: 'Test' }));

    const user = selectFromStore(selectUser);
    expect(user).toBeDefined();
    expect((user as any)?.id).toBe(1);
  });

  test('16. dispatchAction должен возвращать false без store', () => {
    StoreManager.destroy();

    const result = dispatchAction(setUser({ id: 1, name: 'Test' }));
    expect(result).toBe(false);
  });

  test('17. dispatchAction должен возвращать true с store', () => {
    StoreManager.init();

    const result = dispatchAction(setUser({ id: 1, name: 'Test' }));
    expect(result).toBe(true);
  });

  // ============= ТЕСТЫ НА ОШИБКИ =============
  test('18. Не должно быть ошибок при множественных операциях', () => {
    StoreManager.init();

    expect(() => {
      for (let i = 0; i < 10; i++) {
        StoreManager.dispatch(setUser({ id: i, name: `User${i}` }));
        StoreManager.getState();
      }
    }).not.toThrow();
  });

  test('19. Не должно быть ошибок при работе без store', () => {
    StoreManager.destroy();

    expect(() => {
      StoreManager.getState();
      StoreManager.dispatch(setUser({ id: 1, name: 'Test' }));
      selectFromStore(selectUser);
      dispatchAction(setUser({ id: 1, name: 'Test' }));
    }).not.toThrow();
  });

  test('20. Проверка isAvailable после разных операций', () => {
    expect(StoreManager.isAvailable).toBe(false);

    StoreManager.init();
    expect(StoreManager.isAvailable).toBe(true);

    StoreManager.dispatch(setUser({ id: 1, name: 'Test' }));
    expect(StoreManager.isAvailable).toBe(true);

    StoreManager.destroy();
    expect(StoreManager.isAvailable).toBe(false);

    StoreManager.init();
    expect(StoreManager.isAvailable).toBe(true);
  });
});
