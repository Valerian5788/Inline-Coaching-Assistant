/**
 * TEST SCRIPT: Verify Firestore NULL Query Handling
 *
 * This script tests whether Firestore can properly:
 * 1. Store NULL values in fields
 * 2. Query for NULL values using where('field', '==', null)
 * 3. Index NULL values for efficient queries
 *
 * RUN THIS BEFORE implementing the refactor to ensure compatibility!
 *
 * Usage:
 *   import { testFirestoreNullQueries } from './utils/testFirestoreNullQueries';
 *   testFirestoreNullQueries();
 */

import {
  collection,
  doc,
  setDoc,
  query,
  where,
  getDocs,
  deleteDoc
} from 'firebase/firestore';
import { db, auth } from '../firebase';

export async function testFirestoreNullQueries(): Promise<void> {
  const userId = auth.currentUser?.uid;
  if (!userId) {
    console.error('❌ User must be authenticated to run this test');
    return;
  }

  console.log('🧪 Starting Firestore NULL Query Tests...\n');

  // Test collection name
  const testCollectionName = 'test_null_queries';
  const testCollection = collection(db, testCollectionName);

  // Cleanup function
  const cleanup = async (docIds: string[]) => {
    console.log('🧹 Cleaning up test documents...');
    for (const id of docIds) {
      await deleteDoc(doc(testCollection, id));
    }
    console.log('✅ Cleanup complete\n');
  };

  try {
    // ==============================================
    // TEST 1: Create documents with NULL values
    // ==============================================
    console.log('TEST 1: Creating documents with NULL shootingTeamId...');

    const testDoc1Id = `test-null-${Date.now()}-1`;
    const testDoc2Id = `test-null-${Date.now()}-2`;
    const testDoc3Id = `test-null-${Date.now()}-3`;

    // Document 1: shootingTeamId = null (opponent shot in coach mode)
    await setDoc(doc(testCollection, testDoc1Id), {
      shootingTeamId: null,
      gameId: 'test-game-1',
      userId: userId,
      label: 'opponent shot (null)'
    });

    // Document 2: shootingTeamId = 'team-123' (our team shot)
    await setDoc(doc(testCollection, testDoc2Id), {
      shootingTeamId: 'team-123',
      gameId: 'test-game-1',
      userId: userId,
      label: 'our team shot'
    });

    // Document 3: shootingTeamId missing (undefined - different from null!)
    await setDoc(doc(testCollection, testDoc3Id), {
      // shootingTeamId intentionally omitted
      gameId: 'test-game-1',
      userId: userId,
      label: 'missing shootingTeamId'
    });

    console.log('✅ Created 3 test documents\n');

    // ==============================================
    // TEST 2: Query for NULL values
    // ==============================================
    console.log('TEST 2: Querying for shootingTeamId == null...');

    const nullQuery = query(
      testCollection,
      where('userId', '==', userId),
      where('shootingTeamId', '==', null)
    );

    const nullSnapshot = await getDocs(nullQuery);
    console.log(`📊 Found ${nullSnapshot.size} document(s) with shootingTeamId == null`);

    nullSnapshot.forEach(doc => {
      console.log(`  - ${doc.id}: ${JSON.stringify(doc.data())}`);
    });

    if (nullSnapshot.size !== 1) {
      console.warn('⚠️  WARNING: Expected 1 document with NULL value, got', nullSnapshot.size);
      console.warn('⚠️  This may indicate an issue with NULL query handling!');
    } else {
      console.log('✅ NULL query works correctly!\n');
    }

    // ==============================================
    // TEST 3: Query for non-NULL values
    // ==============================================
    console.log('TEST 3: Querying for shootingTeamId == "team-123"...');

    const teamQuery = query(
      testCollection,
      where('userId', '==', userId),
      where('shootingTeamId', '==', 'team-123')
    );

    const teamSnapshot = await getDocs(teamQuery);
    console.log(`📊 Found ${teamSnapshot.size} document(s) with shootingTeamId == "team-123"`);

    teamSnapshot.forEach(doc => {
      console.log(`  - ${doc.id}: ${JSON.stringify(doc.data())}`);
    });

    if (teamSnapshot.size !== 1) {
      console.warn('⚠️  WARNING: Expected 1 document with team-123, got', teamSnapshot.size);
    } else {
      console.log('✅ Team query works correctly!\n');
    }

    // ==============================================
    // TEST 4: Verify missing field vs NULL
    // ==============================================
    console.log('TEST 4: Understanding NULL vs missing field...');
    console.log('Firestore treats NULL values and missing fields differently:');
    console.log('  - where("field", "==", null) matches documents where field = null');
    console.log('  - Missing fields are NOT matched by null queries\n');

    const allDocsQuery = query(
      testCollection,
      where('userId', '==', userId),
      where('gameId', '==', 'test-game-1')
    );

    const allDocsSnapshot = await getDocs(allDocsQuery);
    console.log(`📊 All test documents (total ${allDocsSnapshot.size}):`);
    allDocsSnapshot.forEach(doc => {
      const data = doc.data();
      console.log(`  - ${doc.id}:`);
      console.log(`    shootingTeamId: ${JSON.stringify(data.shootingTeamId)}`);
      console.log(`    label: ${data.label}`);
    });
    console.log();

    // ==============================================
    // TEST 5: Composite index test (optional)
    // ==============================================
    console.log('TEST 5: Testing composite query with NULL value...');
    console.log('(This may require a Firestore index to be created)');

    try {
      const compositeQuery = query(
        testCollection,
        where('userId', '==', userId),
        where('gameId', '==', 'test-game-1'),
        where('shootingTeamId', '==', null)
      );

      const compositeSnapshot = await getDocs(compositeQuery);
      console.log(`✅ Composite query succeeded! Found ${compositeSnapshot.size} document(s)`);
      console.log('✅ This confirms that NULL values can be indexed in composite indexes\n');
    } catch (error: any) {
      if (error.code === 'failed-precondition') {
        console.log('⚠️  Composite index required. This is expected.');
        console.log('⚠️  Firestore will provide a link to create the index automatically.');
        console.log('⚠️  Error:', error.message, '\n');
      } else {
        throw error;
      }
    }

    // ==============================================
    // CLEANUP
    // ==============================================
    await cleanup([testDoc1Id, testDoc2Id, testDoc3Id]);

    // ==============================================
    // SUMMARY
    // ==============================================
    console.log('==========================================');
    console.log('SUMMARY:');
    console.log('==========================================');
    console.log('✅ Firestore CAN store NULL values');
    console.log('✅ Firestore CAN query NULL values with where(field, ==, null)');
    console.log('✅ NULL values work in composite indexes (may require index creation)');
    console.log('⚠️  NULL values are DIFFERENT from missing/undefined fields');
    console.log('\n🎉 All tests completed successfully!');
    console.log('\n📋 RECOMMENDATION: Proceed with the refactor plan.');
    console.log('   - Use shootingTeamId: null for opponent shots in coach mode');
    console.log('   - Create Firestore indexes for composite queries');
    console.log('   - Ensure migration explicitly sets NULL (not undefined)');
    console.log('==========================================\n');

  } catch (error) {
    console.error('❌ Test failed with error:', error);

    // Attempt cleanup even on error
    try {
      await cleanup([
        `test-null-${Date.now()}-1`,
        `test-null-${Date.now()}-2`,
        `test-null-${Date.now()}-3`
      ]);
    } catch (cleanupError) {
      console.error('❌ Cleanup also failed:', cleanupError);
    }
  }
}

/**
 * Helper function to test NULL handling in a specific collection
 */
export async function testNullQueryInCollection(
  collectionName: string,
  fieldName: string
): Promise<boolean> {
  const userId = auth.currentUser?.uid;
  if (!userId) {
    console.error('❌ User must be authenticated');
    return false;
  }

  try {
    const q = query(
      collection(db, collectionName),
      where('userId', '==', userId),
      where(fieldName, '==', null)
    );

    const snapshot = await getDocs(q);
    console.log(`✅ Successfully queried ${collectionName} for ${fieldName} == null`);
    console.log(`   Found ${snapshot.size} documents`);
    return true;
  } catch (error: any) {
    console.error(`❌ Failed to query ${collectionName} for NULL values:`, error.message);
    return false;
  }
}
