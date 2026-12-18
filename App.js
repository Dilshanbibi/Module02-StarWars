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

import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';

import { useNetInfo } from '@react-native-community/netinfo';

import {
  NavigationContainer,
  useIsFocused,
  useNavigation,
} from '@react-navigation/native';

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();
const Stack = createNativeStackNavigator();

const BANNER_URI =
  'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1200&q=80';

// Module 05: Lazy-loaded banner image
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

  return (
    <View style={styles.banner}>
      {requested && !failed && (
        <Image
          source={{ uri: BANNER_URI }}
          style={styles.bannerImage}
          resizeMode="cover"
          accessibilityLabel="Earth viewed from space"
          onLoadStart={() => setLoading(true)}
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

// Module 05 Assignment 1: Swipeable list items
// Swiping opens a modal.
// Tapping a planet opens its details screen.
function SwipeableItem({
  item,
  onSwipe,
  onSelect,
  showDetails,
}) {
  const swipeableRef = useRef(null);

  const itemName = item.name || item.title || 'Unknown';

  const handleSwipe = () => {
    swipeableRef.current?.close();

    // Always display the item's text when swiped.
    onSwipe(item);
  };

  const renderRightActions = () => (
    <View style={styles.swipeAction}>
      <Text style={styles.swipeActionText}>
        View
      </Text>
    </View>
  );

  const renderLeftActions = () => (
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
      renderLeftActions={renderLeftActions}
      onSwipeableOpen={handleSwipe}
      rightThreshold={40}
      leftThreshold={40}
      overshootRight={false}
      overshootLeft={false}
      enableTrackpadTwoFingerGesture
    >
      <TouchableOpacity
        style={styles.listItem}
        onPress={() => onSelect(item)}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={`View ${itemName}`}
      >
        <View style={styles.itemRow}>
          <Text style={styles.itemText}>
            {itemName}
          </Text>

          {showDetails && (
            <Text style={styles.itemArrow}>
              ›
            </Text>
          )}
        </View>
      </TouchableOpacity>
    </Swipeable>
  );
}

// Reusable planet information row
function DetailRow({ label, value }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>
        {label}
      </Text>

      <Text style={styles.detailValue}>
        {value}
      </Text>
    </View>
  );
}

// Format API values
function formatValue(value, unit = '') {
  if (
    value === undefined ||
    value === null ||
    value === '' ||
    value === 'unknown' ||
    value === 'n/a'
  ) {
    return 'Unknown';
  }

  return unit ? `${value} ${unit}` : String(value);
}

// Format large numbers
function formatNumber(value, unit = '') {
  if (
    value === undefined ||
    value === null ||
    value === '' ||
    value === 'unknown' ||
    value === 'n/a'
  ) {
    return 'Unknown';
  }

  const number = Number(value);

  if (!Number.isFinite(number)) {
    return formatValue(value, unit);
  }

  const formatted = number.toLocaleString('en-US');

  return unit ? `${formatted} ${unit}` : formatted;
}

// Module 07: Planet Details screen
function PlanetDetailsScreen({ route, navigation }) {
  const planet = route.params?.planet;

  if (!planet) {
    return (
      <View style={styles.detailsErrorContainer}>
        <Text style={styles.errorText}>
          Planet information is unavailable.
        </Text>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>
            Back to Planets
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.detailsContainer}
      contentContainerStyle={styles.detailsContent}
    >
      <View style={styles.detailsHeader}>
        <Text style={styles.planetIcon}>
          🪐
        </Text>

        <Text style={styles.detailsTitle}>
          {planet.name || 'Unknown Planet'}
        </Text>

        <Text style={styles.detailsSubtitle}>
          Star Wars Planet Information
        </Text>
      </View>

      <View style={styles.detailsCard}>
        <Text style={styles.sectionTitle}>
          General Information
        </Text>

        <DetailRow
          label="Planet Name"
          value={formatValue(planet.name)}
        />

        <DetailRow
          label="Climate"
          value={formatValue(planet.climate)}
        />

        <DetailRow
          label="Terrain"
          value={formatValue(planet.terrain)}
        />

        <DetailRow
          label="Population"
          value={formatNumber(planet.population)}
        />
      </View>

      <View style={styles.detailsCard}>
        <Text style={styles.sectionTitle}>
          Physical Characteristics
        </Text>

        <DetailRow
          label="Diameter"
          value={formatNumber(planet.diameter, 'km')}
        />

        <DetailRow
          label="Gravity"
          value={formatValue(planet.gravity)}
        />

        <DetailRow
          label="Surface Water"
          value={
            planet.surface_water === undefined ||
            planet.surface_water === null ||
            planet.surface_water === '' ||
            planet.surface_water === 'unknown' ||
            planet.surface_water === 'n/a'
              ? 'Unknown'
              : `${planet.surface_water}%`
          }
        />
      </View>

      <View style={styles.detailsCard}>
        <Text style={styles.sectionTitle}>
          Rotation and Orbit
        </Text>

        <DetailRow
          label="Rotation Period"
          value={formatValue(
            planet.rotation_period,
            'hours'
          )}
        />

        <DetailRow
          label="Orbital Period"
          value={formatValue(
            planet.orbital_period,
            'days'
          )}
        />
      </View>

      <View style={styles.detailsCard}>
        <Text style={styles.sectionTitle}>
          Related Information
        </Text>

        <DetailRow
          label="Known Residents"
          value={
            Array.isArray(planet.residents)
              ? String(planet.residents.length)
              : 'Unknown'
          }
        />

        <DetailRow
          label="Film Appearances"
          value={
            Array.isArray(planet.films)
              ? String(planet.films.length)
              : 'Unknown'
          }
        />
      </View>

      <Text style={styles.sourceText}>
        Information provided by the Star Wars API.
      </Text>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
        accessibilityRole="button"
      >
        <Text style={styles.backButtonText}>
          ← Back to Planets
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

// Reusable screen for Planets, Films, and Spaceships
function StarWarsScreen({ title, endpoint }) {
  const navigation = useNavigation();

  const showDetails = endpoint === 'planets';

  // Module 06: Network connectivity
  const netInfo = useNetInfo();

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

  // Search state
  const [searchText, setSearchText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [modalText, setModalText] = useState('');
  const [modalTitle, setModalTitle] = useState('');

  // Module 05 Assignment 2: Animation values
  const fadeAnimation = useRef(
    new Animated.Value(0)
  ).current;

  const scaleAnimation = useRef(
    new Animated.Value(0.75)
  ).current;

  // Fetch data from Star Wars API
  useEffect(() => {
    let active = true;

    if (offline) {
      setLoading(false);
      setError('');
      return;
    }

    const controller = new AbortController();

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

        const results = Array.isArray(data)
          ? data
          : Array.isArray(data?.results)
          ? data.results
          : null;

        if (!results) {
          throw new Error('Unexpected API response.');
        }

        if (active) {
          setItems(
            results.filter(
              (item) => item && typeof item === 'object'
            )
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
  }, [endpoint, offline, retryCount]);

  // Open the animated modal
  const openModal = (heading, message) => {
    fadeAnimation.stopAnimation();
    scaleAnimation.stopAnimation();

    fadeAnimation.setValue(0);
    scaleAnimation.setValue(0.75);

    setModalTitle(heading);
    setModalText(String(message));
    setModalVisible(true);
  };

  // Module 05 Assignment 2: Fade and scale animation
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
    ]).start(() => {
      setModalVisible(false);
    });
  };

  // Module 04: Search input and search modal
  const handleSearch = () => {
    const query = searchText.trim();

    if (query === '') {
      openModal(
        'Search',
        'Please enter a search term.'
      );

      return;
    }

    setSearchQuery(query);

    openModal('Search Term', query);
  };

  // Clear search and restore the full list
  const handleClearSearch = () => {
    setSearchText('');
    setSearchQuery('');
  };

  // Case-insensitive search filtering
  const filteredItems = items.filter((item) => {
    const itemName = String(
      item.name || item.title || ''
    );

    return itemName
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
  });

  // Module 05 Assignment 1:
  // Swiping ANY item displays its text in a modal.
  const handleSwipeItem = (item) => {
    openModal(
      'Selected Item',
      item.name || item.title || 'Unknown'
    );
  };

  // Module 07:
  // Tapping a planet opens the Planet Details screen.
  const handleItem = (item) => {
    if (showDetails) {
      navigation.navigate('PlanetDetails', {
        planet: item,
      });
    } else {
      openModal(
        'Selected Item',
        item.name || item.title || 'Unknown'
      );
    }
  };

  return (
    <View style={styles.container}>

      {/* Module 05 Assignment 3: Lazy-loaded image */}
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

      <Text style={styles.title}>
        {title}
      </Text>

      {/* Search input and buttons */}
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
          accessibilityLabel={`Search ${title}`}
        />

        <View style={styles.searchButtons}>
          <View style={styles.searchButton}>
            <Button
              title="Search"
              onPress={handleSearch}
            />
          </View>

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
      </View>

      <Text style={styles.instructions}>
        {showDetails
          ? 'Swipe a planet left or right to view its name. Tap to view its details.'
          : 'Swipe left or right, or tap an item to view its name.'}
      </Text>

      {/* Search results count */}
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

      {/* Offline, loading, error, and data display */}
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
        // Module 05 Assignment 1:
        // ScrollView allows users to scroll through all items.
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={true}
        >

          {offline && items.length > 0 && (
            <Text style={styles.cachedText}>
              Showing previously loaded data.
            </Text>
          )}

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

          {/* Every item is swipeable */}
          {filteredItems.map((item, index) => {
            const itemName =
              item.name || item.title || 'Unknown';

            return (
              <SwipeableItem
                key={
                  item.url ||
                  `${endpoint}-${itemName}-${index}`
                }
                item={item}
                onSwipe={handleSwipeItem}
                onSelect={handleItem}
                showDetails={showDetails}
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
                accessibilityRole="button"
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

// Drawer navigation for Android and Web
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

// Platform-specific navigation
function MainNavigation() {
  return Platform.OS === 'ios'
    ? <IOSNavigation />
    : <DrawerNavigation />;
}

// Main application
export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer>
        <Stack.Navigator>

          <Stack.Screen
            name="Main"
            component={MainNavigation}
            options={{
              headerShown: false,
            }}
          />

          <Stack.Screen
            name="PlanetDetails"
            component={PlanetDetailsScreen}
            options={{
              title: 'Planet Details',
              headerStyle: {
                backgroundColor: '#101827',
              },
              headerTintColor: '#ffffff',
              headerTitleStyle: {
                fontWeight: 'bold',
              },
              headerBackTitle: 'Back',
            }}
          />

        </Stack.Navigator>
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

  // Banner styles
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

  // Offline warning styles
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

  // Responsive search layout
  searchContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },

  searchInput: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 120,
    minWidth: 0,
    borderWidth: 1,
    borderColor: '#bbbbbb',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#ffffff',
  },

  searchButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  searchButton: {
    flexShrink: 0,
  },

  clearButton: {
    flexShrink: 0,
  },

  // Search result styles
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

  // ScrollView styles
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

  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  itemText: {
    flex: 1,
    fontSize: 18,
    color: '#222222',
  },

  itemArrow: {
    fontSize: 26,
    color: '#4682b4',
    fontWeight: 'bold',
    marginLeft: 10,
  },

  // Swipeable action styles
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

  // Planet Details screen styles
  detailsContainer: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },

  detailsContent: {
    padding: 16,
    paddingBottom: 35,
    width: '100%',
    maxWidth: 800,
    alignSelf: 'center',
  },

  detailsHeader: {
    backgroundColor: '#101827',
    borderRadius: 14,
    padding: 28,
    alignItems: 'center',
    marginBottom: 18,
  },

  planetIcon: {
    fontSize: 55,
    marginBottom: 10,
  },

  detailsTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFE81F',
    textAlign: 'center',
    marginBottom: 8,
  },

  detailsSubtitle: {
    color: '#cbd5e1',
    fontSize: 15,
    textAlign: 'center',
  },

  detailsCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 18,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#101827',
    marginBottom: 12,
  },

  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#eeeeee',
  },

  detailLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#475569',
    paddingRight: 12,
  },

  detailValue: {
    flex: 1,
    fontSize: 15,
    color: '#101827',
    textAlign: 'right',
    fontWeight: '500',
  },

  sourceText: {
    color: '#64748b',
    fontSize: 13,
    textAlign: 'center',
    marginVertical: 12,
  },

  backButton: {
    backgroundColor: '#101827',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },

  backButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  detailsErrorContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    padding: 20,
  },
});
