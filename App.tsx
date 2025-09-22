import * as OpSqlite from '@op-engineering/op-sqlite';
import { useEffect, useState } from 'react';
import { Button, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

function App() {
  const [db, setDb] = useState<OpSqlite.DB | null>(null);

  useEffect(() => {
    const newDb = OpSqlite.open({ name: 'myDB' });
    setDb(newDb);

    return () => {
      newDb.close();
    };
  }, []);

  if (!db) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <AppContent db={db} />
    </SafeAreaProvider>
  );
}

interface AppContentProps {
  db: OpSqlite.DB;
}

function AppContent({ db }: AppContentProps) {
  const onPress = async () => {
    await db.executeRaw(`
                  CREATE TABLE IF NOT EXISTS users (
                    id INTEGER PRIMARY KEY,
                    name TEXT NOT NULL,
                    age INTEGER NOT NULL)
                  `);
  };

  const addUser = async () => {
    await db.transaction(async tx => {
      await tx.execute(`
                  INSERT INTO users (name, age)
                  VALUES ('rami', 26)
                  `);
    });
  };

  useEffect(() => {
    const unsubscribe = db.reactiveExecute({
      query: `SELECT * FROM users`,
      fireOn: [
        {
          table: 'users',
        },
      ],
      arguments: [],
      callback: res => {
        console.log('res', res);
      },
    });

    return () => {
      unsubscribe();
    };
  }, [db]);

  return (
    <SafeAreaView style={styles.container}>
      <Button title="Create table" onPress={onPress} />
      <Button title="Add user" onPress={addUser} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default App;
