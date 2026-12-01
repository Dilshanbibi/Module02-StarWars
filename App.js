
import 'react-native-gesture-handler';
import React, { useEffect, useState, useRef } from 'react';

import {
  View,
  Text,
  TextInput,
  Button,
  Modal,
  Pressable,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  Platform,
} from 'react-native';

import {
  GestureHandlerRootView,
} from 'react-native-gesture-handler';

import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';

import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';

import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';

// Reusable swipeable list item
function SwipeableItem({ name, onSwipe }) {
  const swipeRef = useRef(null);

  function renderRightActions() {
    return (
      <View style={styles.swipeAction}>
        <Text style={styles.swipeText}>View</Text>
      </View>
    );
  }

  return (
    <Swipeable
      ref={swipeRef}
      renderRightActions={renderRightActions}
      rightThreshold={30}
      overshootRight={false}
      enableTrackpadTwoFingerGesture={true}
      touchAction="pan-y"
      onSwipeableOpen={() => {
        swipeRef.current?.close();
        onSwipe(name);
      }}
    >
      <View style={styles.listItem}>
        <Text style={styles.itemText}>{name}</Text>
      </View>
    </Swipeable>
  );
}

// Reusable Star Wars screen
function StarWarsList({ title, endpoint, labelField }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchText, setSearchText] = useState('');
  const [modalText, setModalText] = useState('');
  const [modalTitle, setModalTitle] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  // Fetch data from the Star Wars API
  useEffect(() => {
    let active = true;

    async function fetchData() {
      try {
        const response = await fetch(
          `https://swapi.dev/api/${endpoint}/`
        );

        if (!response.ok) {
          throw new Error('Failed to fetch data');
        }

        const data = await response.json();

        if (active) {
          setItems(data.results);
        }
      } catch (err) {
        if (active) {
          setError('Unable to load Star Wars data.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchData();

    return () => {
      active = false;
    };
  }, [endpoint]);

  // Display the submitted search text
  function handleSearch() {
    setModalTitle('Search Result');
    setModalText(`You entered: ${searchText}`);
    setModalVisible(true);
  }

  // Display the name of the swiped item
  function handleSwipe(name) {
    setModalTitle('Selected Item');
    setModalText(name);
    setModalVisible(true);
  }

  // Close the modal dialog
  function closeModal() {
    setModalVisible(false);
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={['bottom']}
    >
      <Text style={styles.title}>{title}</Text>

      {/* Search box from Module 04 */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder={`Search ${title}...`}
          value={searchText}
          onChangeText={setSearchText}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />

        <Button
          title="Search"
          onPress={handleSearch}
        />
      </View>

      <Text style={styles.instructions}>
        Swipe left on an item to view its name.
      </Text>

      {/* Scrollable and swipeable API list */}
      {loading ? (
        <ActivityIndicator
          size="large"
          color="#333333"
        />
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={true}
          keyboardShouldPersistTaps="handled"
        >
          {items.map((item) => (
            <SwipeableItem
              key={item.url}
              name={item[labelField]}
              onSwipe={handleSwipe}
            />
          ))}
        </ScrollView>
      )}

      {/* Modal for search and swipe actions */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {modalTitle}
            </Text>

            <Text style={styles.modalText}>
              {modalText}
            </Text>

            <Pressable
              style={styles.closeButton}
              onPress={closeModal}
            >
              <Text style={styles.closeButtonText}>
                OK
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// Planets screen
function PlanetsScreen() {
  return (
    <StarWarsList
      title="Planets"
      endpoint="planets"
      labelField="name"
    />
  );
}

// Films screen
function FilmsScreen() {
  return (
    <StarWarsList
      title="Films"
      endpoint="films"
      labelField="title"
    />
  );
}

// Spaceships screen
function SpaceshipsScreen() {
  return (
    <StarWarsList
      title="Spaceships"
      endpoint="starships"
      labelField="name"
    />
  );
}

const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

// Bottom tab navigation for iOS
function IosNavigation() {
  return (
    <Tab.Navigator>
      <Tab.Screen
        name="Planets"
        component={PlanetsScreen}
      />

      <Tab.Screen
        name="Films"
        component={FilmsScreen}
      />

      <Tab.Screen
        name="Spaceships"
        component={SpaceshipsScreen}
      />
    </Tab.Navigator>
  );
}

// Drawer navigation for Android and web
function AndroidNavigation() {
  return (
    <Drawer.Navigator initialRouteName="Planets">
      <Drawer.Screen
        name="Planets"
        component={PlanetsScreen}
      />

      <Drawer.Screen
        name="Films"
        component={FilmsScreen}
      />

      <Drawer.Screen
        name="Spaceships"
        component={SpaceshipsScreen}
      />
    </Drawer.Navigator>
  );
}

// Main application
export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <NavigationContainer>
          {Platform.OS === 'ios' ? (
            <IosNavigation />
          ) : (
            <AndroidNavigation />
          )}
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

// Application styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 20,
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 10,
  },

  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#999999',
    borderRadius: 8,
    padding: 12,
    marginRight: 10,
    fontSize: 16,
  },

  instructions: {
    textAlign: 'center',
    color: '#666666',
    marginBottom: 15,
    fontSize: 14,
  },

  scrollView: {
    flex: 1,
  },

  list: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },

  listItem: {
    padding: 18,
    marginBottom: 10,
    backgroundColor: '#eeeeee',
    borderRadius: 8,
  },

  itemText: {
    fontSize: 18,
    color: '#222222',
  },

  swipeAction: {
    backgroundColor: '#2878c8',
    justifyContent: 'center',
    alignItems: 'center',
    width: 100,
    marginBottom: 10,
    borderRadius: 8,
  },

  swipeText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  error: {
    color: 'red',
    textAlign: 'center',
    margin: 20,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalContent: {
    width: '80%',
    maxWidth: 400,
    backgroundColor: '#ffffff',
    padding: 25,
    borderRadius: 12,
    alignItems: 'center',
  },

  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
  },

  modalText: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 20,
  },

  closeButton: {
    backgroundColor: '#333333',
    paddingVertical: 12,
    paddingHorizontal: 35,
    borderRadius: 8,
  },

  closeButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
