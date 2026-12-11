
import 'react-native-gesture-handler';

import React, { useState, useEffect, useRef } from 'react';

import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Button,
  ScrollView,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  Animated,
  Image,
} from 'react-native';

import {
  GestureHandlerRootView,
} from 'react-native-gesture-handler';

import { useNetInfo } from '@react-native-community/netinfo';

import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';

import {
  NavigationContainer,
  useIsFocused,
} from '@react-navigation/native';

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';

const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

// Module 05 Assignment 3: Space-themed banner image
const BANNER_URI =
  'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1200&q=80';

// Lazy-loaded image component
function LazyBanner({ offline }) {
  const isFocused = useIsFocused();

  const [requested, setRequested] = useState(false);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (isFocused && !offline) {
      setRequested(true);
    }
  }, [isFocused, offline]);

  // Retry the image when connectivity returns
  useEffect(() => {
    if (!offline && failed) {
      setFailed(false);
      setLoading(true);
    }
  }, [offline]);

  return (
    <View style={styles.banner}>
      {requested && !failed && (
        <Image
          source={{ uri: BANNER_URI }}
          style={styles.bannerImage}
          resizeMode="cover"
          accessibilityLabel="Earth viewed from space"
          onLoadEnd={() => setLoading(false)}
          onError={() => {
            setFailed(true);
            setLoading(false);
          }}
        />
      )}

      {requested && loading && !failed && !offline && (
        <ActivityIndicator
          style={StyleSheet.absoluteFill}
          color="#ffffff"
          size="large"
        />
      )}

      {offline && !requested && (
        <Text style={styles.bannerError}>
          Image unavailable while offline.
        </Text>
      )}

      {failed && (
        <Text style={styles.bannerError}>
          Unable to load image.
        </Text>
      )}
    </View>
  );
}

// Reusable Swipeable list item
function SwipeableItem({ itemName, onSelect }) {
  const swipeableRef = useRef(null);

  const handleSwipe = () => {
    swipeableRef.current?.close();
    onSelect(itemName);
  };

  const renderRightActions = () => (
    <View style={styles.swipeAction}>
      <Text style={styles.swipeActionText}>
        View
      </Text>
    </View>
  );

  return (
    <Swipeable
      ref={swipeableRef}
      renderRightActions={renderRightActions}
      onSwipeableOpen={handleSwipe}
      rightThreshold={40}
      overshootRight={false}
      enableTrackpadTwoFingerGesture
    >
      <TouchableOpacity
        style={styles.listItem}
        onPress={() => onSelect(itemName)}
        activeOpacity={0.7}
      >
        <Text style={styles.itemText}>
          {itemName}
        </Text>
      </TouchableOpacity>
    </Swipeable>
  );
}

// Reusable screen for Planets, Films, and Spaceships
function StarWarsScreen({ title, endpoint }) {

  // Module 06: Detect network connectivity
  const netInfo = useNetInfo();

  // Updated network detection for Expo Snack Web.
  // On web, use the browser's connection status.
  // API request failures are handled separately.
  const [webOffline, setWebOffline] = useState(() => {
    if (
      Platform.OS === 'web' &&
      typeof navigator !== 'undefined'
    ) {
      return navigator.onLine === false;
    }

    return false;
  });

  useEffect(() => {
    if (
      Platform.OS !== 'web' ||
      typeof window === 'undefined'
    ) {
      return;
    }

    const handleOnline = () => {
      setWebOffline(false);
    };

    const handleOffline = () => {
      setWebOffline(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const offline =
    Platform.OS === 'web'
      ? webOffline
      : netInfo.isConnected === false ||
        netInfo.isInternetReachable === false;

  const [retryCount, setRetryCount] = useState(0);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Module 07: Search state
  const [searchText, setSearchText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [modalText, setModalText] = useState('');
  const [modalTitle, setModalTitle] = useState('');

  // Animation values from Module 05 Assignment 2
  const fadeAnimation = useRef(
    new Animated.Value(0)
  ).current;

  const scaleAnimation = useRef(
    new Animated.Value(0.75)
  ).current;

  // Fetch data from the Star Wars API
  useEffect(() => {
    let active = true;

    // Do not fetch data when the network is unavailable
    if (offline) {
      setLoading(false);
      setError('');
      return;
    }

    const controller = new AbortController();

    // Prevent requests from loading indefinitely
    const timeout = setTimeout(() => {
      controller.abort();
    }, 15000);

    async function fetchData() {
      try {
        setLoading(true);
        setError('');

        const response = await fetch(
          `https://swapi.info/api/${endpoint}`,
          {
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error('Unable to fetch data.');
        }

        const data = await response.json();

        if (active) {
          setItems(
            Array.isArray(data)
              ? data
              : data.results || []
          );
        }
      } catch (err) {
        if (active) {
          setError(
            'Unable to reach the Star Wars service. Please check your internet connection and try again.'
          );
        }
      } finally {
        clearTimeout(timeout);

        if (active) {
          setLoading(false);
        }
      }
    }

    fetchData();

    return () => {
      active = false;
      clearTimeout(timeout);
      controller.abort();
    };

    // Automatically reload when internet connectivity returns
  }, [endpoint, offline, retryCount]);

  // Open modal and reset animation values
  const openModal = (heading, message) => {
    fadeAnimation.stopAnimation();
    scaleAnimation.stopAnimation();

    fadeAnimation.setValue(0);
    scaleAnimation.setValue(0.75);

    setModalTitle(heading);
    setModalText(message);
    setModalVisible(true);
  };

  // Fade-in and scale animation
  useEffect(() => {
    if (modalVisible) {
      const animation = Animated.parallel([
        Animated.timing(fadeAnimation, {
          toValue: 1,
          duration: 400,
          useNativeDriver: Platform.OS !== 'web',
        }),

        Animated.spring(scaleAnimation, {
          toValue: 1,
          friction: 7,
          tension: 50,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]);

      animation.start();

      return () => animation.stop();
    }
  }, [modalVisible, fadeAnimation, scaleAnimation]);

  // Close modal with animation
  const closeModal = () => {
    Animated.parallel([
      Animated.timing(fadeAnimation, {
        toValue: 0,
        duration: 200,
        useNativeDriver: Platform.OS !== 'web',
      }),

      Animated.timing(scaleAnimation, {
        toValue: 0.75,
        duration: 200,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start(({ finished }) => {
      if (finished) {
        setModalVisible(false);
      }
    });
  };

  // Module 07: Search and filter the displayed list
  const handleSearch = () => {
    setSearchQuery(searchText.trim());
  };

  // Clear the search and restore the original list
  const handleClearSearch = () => {
    setSearchText('');
    setSearchQuery('');
  };

  // Case-insensitive search filtering
  // Supports both names and film titles
  const filteredItems = items.filter((item) => {
    const itemName = item.name || item.title || '';

    return itemName
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
  });

  // Display selected item's name
  const handleItem = (itemName) => {
    openModal('Selected Item', itemName);
  };

  return (
    <View style={styles.container}>

      {/* Module 05: Lazy-loaded image */}
      <LazyBanner offline={offline} />

      {/* Module 06: Offline warning */}
      {offline && (
        <View
          style={styles.offlineBanner}
          accessibilityRole="alert"
        >
          <Text style={styles.offlineTitle}>
            No Internet Connection
          </Text>

          <Text style={styles.offlineText}>
            You are offline. Please check your internet
            connection. Data will reload automatically
            when you reconnect.
          </Text>
        </View>
      )}

      {/* Screen title */}
      <Text style={styles.title}>
        {title}
      </Text>

      {/* Module 07: Search box */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder={`Search ${title}...`}
          value={searchText}
          onChangeText={(text) => {
            setSearchText(text);

            if (text.trim() === '') {
              setSearchQuery('');
            }
          }}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
          autoCorrect={false}
        />

        <Button
          title="Search"
          onPress={handleSearch}
        />

        {(searchText !== '' || searchQuery !== '') && (
          <View style={styles.clearButton}>
            <Button
              title="Clear"
              color="#666666"
              onPress={handleClearSearch}
            />
          </View>
        )}
      </View>

      <Text style={styles.instructions}>
        Swipe left or tap an item to view its name.
      </Text>

      {/* Display the number of matching results */}
      {searchQuery !== '' &&
        !loading &&
        items.length > 0 && (
          <Text style={styles.searchResultsText}>
            {filteredItems.length}{' '}
            {filteredItems.length === 1
              ? 'result'
              : 'results'}{' '}
            found for "{searchQuery}"
          </Text>
        )}

      {/* Display offline message, loading indicator, or data */}
      {offline && items.length === 0 ? (
        <Text style={styles.errorText}>
          Star Wars data is unavailable while offline.
          Please reconnect to the internet.
        </Text>

      ) : loading && !offline && items.length === 0 ? (
        <ActivityIndicator
          size="large"
          color="#333333"
          style={styles.loader}
        />

      ) : error && !offline && items.length === 0 ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>
            {error}
          </Text>

          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => {
              setRetryCount((previous) => previous + 1);
            }}
          >
            <Text style={styles.retryButtonText}>
              Try Again
            </Text>
          </TouchableOpacity>
        </View>

      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
        >

          {/* Previously loaded data remains available offline */}
          {offline && items.length > 0 && (
            <Text style={styles.cachedText}>
              Showing previously loaded data.
            </Text>
          )}

          {/* Keep previously loaded data if a request fails */}
          {error && !offline && items.length > 0 && (
            <View style={styles.errorContainer}>
              <Text style={styles.cachedText}>
                Unable to refresh data. Showing previously
                loaded data.
              </Text>

              <TouchableOpacity
                style={styles.retryButton}
                onPress={() => {
                  setRetryCount((previous) => previous + 1);
                }}
              >
                <Text style={styles.retryButtonText}>
                  Try Again
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Module 07: No matching search results */}
          {filteredItems.length === 0 && (
            <View style={styles.noResultsContainer}>
              <Text style={styles.noResultsText}>
                {searchQuery
                  ? 'No matching results found.'
                  : 'No items available.'}
              </Text>

              {searchQuery !== '' && (
                <Text style={styles.noResultsHint}>
                  Try another search term or clear the search.
                </Text>
              )}
            </View>
          )}

          {/* Module 07: Display only matching items */}
          {filteredItems.map((item, index) => {
            const itemName = item.name || item.title;

            return (
              <SwipeableItem
                key={item.url || `${endpoint}-${itemName}-${index}`}
                itemName={itemName}
                onSelect={handleItem}
              />
            );
          })}
        </ScrollView>
      )}

      {/* Animated modal dialog */}
      <Modal
        transparent={true}
        visible={modalVisible}
        animationType="none"
        onRequestClose={closeModal}
      >
        <GestureHandlerRootView style={{ flex: 1 }}>
          <View style={styles.modalOverlay}>
            <Animated.View
              style={[
                styles.modalContent,
                {
                  opacity: fadeAnimation,
                  transform: [
                    { scale: scaleAnimation },
                  ],
                },
              ]}
            >
              <Text style={styles.modalTitle}>
                {modalTitle}
              </Text>

              <Text style={styles.modalText}>
                {modalText}
              </Text>

              <TouchableOpacity
                style={styles.closeButton}
                onPress={closeModal}
              >
                <Text style={styles.closeButtonText}>
                  Close
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </GestureHandlerRootView>
      </Modal>
    </View>
  );
}

// Planets screen
function PlanetsScreen() {
  return (
    <StarWarsScreen
      title="Planets"
      endpoint="planets"
    />
  );
}

// Films screen
function FilmsScreen() {
  return (
    <StarWarsScreen
      title="Films"
      endpoint="films"
    />
  );
}

// Spaceships screen
function SpaceshipsScreen() {
  return (
    <StarWarsScreen
      title="Spaceships"
      endpoint="starships"
    />
  );
}

// Bottom tab navigation for iOS
function IOSNavigation() {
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
function DrawerNavigation() {
  return (
    <Drawer.Navigator>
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
      <NavigationContainer>
        {Platform.OS === 'ios' ? (
          <IOSNavigation />
        ) : (
          <DrawerNavigation />
        )}
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}

// Application styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    padding: 12,
  },

  // Image banner styles
  banner: {
    height: 120,
    width: '100%',
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#101827',
    justifyContent: 'center',
    alignItems: 'center',
  },

  bannerImage: {
    width: '100%',
    height: '100%',
  },

  bannerError: {
    color: '#ffffff',
    textAlign: 'center',
    fontSize: 14,
  },

  // Module 06: Offline warning styles
  offlineBanner: {
    backgroundColor: '#b91c1c',
    borderRadius: 8,
    padding: 15,
    marginTop: 10,
    marginBottom: 5,
  },

  offlineTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 6,
  },

  offlineText: {
    color: '#ffffff',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },

  cachedText: {
    color: '#856404',
    backgroundColor: '#fff3cd',
    padding: 10,
    borderRadius: 8,
    textAlign: 'center',
    marginBottom: 10,
    fontSize: 14,
  },

  title: {
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 18,
  },

  // Search box styles
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },

  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#bbbbbb',
    borderRadius: 8,
    padding: 12,
    marginRight: 8,
    fontSize: 16,
    backgroundColor: '#ffffff',
  },

  clearButton: {
    marginLeft: 8,
  },

  // Module 07: Search results styles
  searchResultsText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#444444',
    textAlign: 'center',
    marginBottom: 12,
  },

  noResultsContainer: {
    padding: 25,
    alignItems: 'center',
  },

  noResultsText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#555555',
    textAlign: 'center',
    marginBottom: 8,
  },

  noResultsHint: {
    fontSize: 14,
    color: '#777777',
    textAlign: 'center',
  },

  instructions: {
    textAlign: 'center',
    color: '#777777',
    fontSize: 13,
    marginBottom: 12,
  },

  scrollView: {
    flex: 1,
  },

  listContent: {
    paddingBottom: 15,
  },

  listItem: {
    backgroundColor: '#eeeeee',
    padding: 18,
    borderRadius: 8,
    marginBottom: 10,
  },

  itemText: {
    fontSize: 18,
    color: '#222222',
  },

  swipeAction: {
    backgroundColor: '#4682b4',
    justifyContent: 'center',
    alignItems: 'center',
    width: 100,
    borderRadius: 8,
    marginBottom: 10,
  },

  swipeActionText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  loader: {
    marginTop: 30,
  },

  errorContainer: {
    alignItems: 'center',
    padding: 15,
  },

  errorText: {
    color: 'red',
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  },

  retryButton: {
    backgroundColor: '#4682b4',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 8,
    marginTop: 15,
  },

  retryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  // Animated modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalContent: {
    width: '80%',
    maxWidth: 400,
    backgroundColor: '#ffffff',
    borderRadius: 15,
    padding: 25,
    alignItems: 'center',
    elevation: 8,
  },

  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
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
