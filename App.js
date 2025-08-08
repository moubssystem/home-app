import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  SafeAreaView,
  StatusBar,
  Linking,
  Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@home_app_listings';

// Types de logements disponibles
const HOUSING_TYPES = [
  'Studio',
  'Appartement 1 pièce',
  'Appartement 2 pièces',
  'Appartement 3 pièces',
  'Villa',
  'Maison',
  'Chambre',
  'Bureau'
];

// Quartiers communs en Afrique
const COMMON_QUARTIERS = [
  'Centre-ville',
  'Plateau',
  'Cocody',
  'Yopougon',
  'Adjamé',
  'Treichville',
  'Marcory',
  'Koumassi',
  'Abobo',
  'Riviera',
  'Deux-Plateaux',
  'Angré'
];

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('home');
  const [listings, setListings] = useState([]);
  
  // États pour le formulaire de publication
  const [formData, setFormData] = useState({
    quartier: '',
    type: '',
    prix: '',
    description: '',
    contact: ''
  });

  // Charger les annonces au démarrage
  useEffect(() => {
    loadListings();
  }, []);

  // Charger les annonces depuis le stockage local
  const loadListings = async () => {
    try {
      const storedListings = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedListings) {
        setListings(JSON.parse(storedListings));
      }
    } catch (error) {
      console.error('Erreur lors du chargement des annonces:', error);
    }
  };

  // Sauvegarder les annonces dans le stockage local
  const saveListings = async (newListings) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newListings));
      setListings(newListings);
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
    }
  };

  // Publier une nouvelle annonce
  const publishListing = () => {
    const { quartier, type, prix, description, contact } = formData;
    
    // Validation
    if (!quartier || !type || !prix || !description || !contact) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    if (isNaN(prix) || prix <= 0) {
      Alert.alert('Erreur', 'Veuillez saisir un prix valide');
      return;
    }

    // Créer la nouvelle annonce
    const newListing = {
      id: Date.now().toString(),
      quartier,
      type,
      prix: parseInt(prix),
      description,
      contact,
      dateCreation: new Date().toLocaleDateString('fr-FR')
    };

    // Ajouter à la liste
    const updatedListings = [newListing, ...listings];
    saveListings(updatedListings);

    // Réinitialiser le formulaire
    setFormData({
      quartier: '',
      type: '',
      prix: '',
      description: '',
      contact: ''
    });

    Alert.alert('Succès', 'Votre annonce a été publiée !', [
      { text: 'OK', onPress: () => setCurrentScreen('home') }
    ]);
  };

  // Contacter via WhatsApp ou appel
  const handleContact = (contact) => {
    Alert.alert(
      'Contacter',
      `Numéro: ${contact}`,
      [
        {
          text: 'WhatsApp',
          onPress: () => {
            const url = `whatsapp://send?phone=${contact}`;
            Linking.openURL(url).catch(() => {
              Alert.alert('Erreur', 'WhatsApp n\'est pas installé');
            });
          }
        },
        {
          text: 'Appeler',
          onPress: () => {
            const url = `tel:${contact}`;
            Linking.openURL(url);
          }
        },
        { text: 'Annuler', style: 'cancel' }
      ]
    );
  };

  // Formater le prix
  const formatPrice = (price) => {
    return new Intl.NumberFormat('fr-FR').format(price) + ' FCFA';
  };

  // Écran d'accueil
  const HomeScreen = () => (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🏠 Home</Text>
        <Text style={styles.subtitle}>Location de logements en Afrique</Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.mainButton, styles.searchButton]}
          onPress={() => setCurrentScreen('listings')}
        >
          <Text style={styles.buttonIcon}>🔍</Text>
          <Text style={styles.buttonText}>Rechercher un logement</Text>
          <Text style={styles.buttonSubtext}>Parcourir les annonces disponibles</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.mainButton, styles.publishButton]}
          onPress={() => setCurrentScreen('publish')}
        >
          <Text style={styles.buttonIcon}>📝</Text>
          <Text style={styles.buttonText}>Publier une annonce</Text>
          <Text style={styles.buttonSubtext}>Proposer votre logement</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          💡 Application gratuite et simple d'utilisation
        </Text>
        <Text style={styles.footerSubtext}>
          {listings.length} annonce{listings.length !== 1 ? 's' : ''} disponible{listings.length !== 1 ? 's' : ''}
        </Text>
      </View>
    </View>
  );

  // Écran de publication d'annonce
  const PublishScreen = () => (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setCurrentScreen('home')}
        >
          <Text style={styles.backButtonText}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Publier une annonce</Text>
      </View>

      <ScrollView style={styles.form}>
        {/* Quartier */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Quartier *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Plateau, Cocody..."
            value={formData.quartier}
            onChangeText={(text) => setFormData({...formData, quartier: text})}
          />
        </View>

        {/* Type de logement */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Type de logement *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeSelector}>
            {HOUSING_TYPES.map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.typeButton,
                  formData.type === type && styles.typeButtonSelected
                ]}
                onPress={() => setFormData({...formData, type})}
              >
                <Text style={[
                  styles.typeButtonText,
                  formData.type === type && styles.typeButtonTextSelected
                ]}>
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Prix */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Prix mensuel (FCFA) *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: 150000"
            value={formData.prix}
            onChangeText={(text) => setFormData({...formData, prix: text})}
            keyboardType="numeric"
          />
        </View>

        {/* Description */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Description *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Décrivez votre logement (équipements, état, etc.)"
            value={formData.description}
            onChangeText={(text) => setFormData({...formData, description: text})}
            multiline
            numberOfLines={4}
          />
        </View>

        {/* Contact */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Contact (WhatsApp/Téléphone) *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: +225 01 02 03 04 05"
            value={formData.contact}
            onChangeText={(text) => setFormData({...formData, contact: text})}
            keyboardType="phone-pad"
          />
        </View>

        <TouchableOpacity style={styles.publishBtn} onPress={publishListing}>
          <Text style={styles.publishBtnText}>📤 Publier l'annonce</Text>
        </TouchableOpacity>

        <View style={styles.formFooter}>
          <Text style={styles.formFooterText}>
            ⚠️ Vérifiez bien vos informations avant publication
          </Text>
        </View>
      </ScrollView>
    </View>
  );

  // Écran de liste des annonces
  const ListingsScreen = () => (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setCurrentScreen('home')}
        >
          <Text style={styles.backButtonText}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Annonces disponibles</Text>
      </View>

      {listings.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateIcon}>🏠</Text>
          <Text style={styles.emptyStateText}>Aucune annonce disponible</Text>
          <Text style={styles.emptyStateSubtext}>
            Soyez le premier à publier une annonce !
          </Text>
          <TouchableOpacity
            style={styles.emptyStateButton}
            onPress={() => setCurrentScreen('publish')}
          >
            <Text style={styles.emptyStateButtonText}>Publier une annonce</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView style={styles.listingsContainer}>
          {listings.map((listing) => (
            <View key={listing.id} style={styles.listingCard}>
              <View style={styles.listingHeader}>
                <Text style={styles.listingType}>{listing.type}</Text>
                <Text style={styles.listingPrice}>{formatPrice(listing.prix)}</Text>
              </View>
              
              <Text style={styles.listingQuartier}>📍 {listing.quartier}</Text>
              
              <Text style={styles.listingDescription} numberOfLines={3}>
                {listing.description}
              </Text>
              
              <View style={styles.listingFooter}>
                <Text style={styles.listingDate}>📅 {listing.dateCreation}</Text>
                <TouchableOpacity
                  style={styles.contactButton}
                  onPress={() => handleContact(listing.contact)}
                >
                  <Text style={styles.contactButtonText}>📞 Contacter</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );

  // Rendu principal
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
      {currentScreen === 'home' && <HomeScreen />}
      {currentScreen === 'publish' && <PublishScreen />}
      {currentScreen === 'listings' && <ListingsScreen />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2d5a27',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#6c757d',
    textAlign: 'center',
    marginTop: 5,
  },
  backButton: {
    marginBottom: 10,
  },
  backButtonText: {
    fontSize: 16,
    color: '#2d5a27',
    fontWeight: '500',
  },
  buttonContainer: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  mainButton: {
    backgroundColor: '#fff',
    padding: 25,
    borderRadius: 15,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchButton: {
    borderLeftWidth: 4,
    borderLeftColor: '#28a745',
  },
  publishButton: {
    borderLeftWidth: 4,
    borderLeftColor: '#007bff',
  },
  buttonIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  buttonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#343a40',
    marginBottom: 5,
  },
  buttonSubtext: {
    fontSize: 14,
    color: '#6c757d',
    textAlign: 'center',
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#6c757d',
    textAlign: 'center',
  },
  footerSubtext: {
    fontSize: 12,
    color: '#adb5bd',
    marginTop: 5,
  },
  form: {
    flex: 1,
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#343a40',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#dee2e6',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  typeSelector: {
    flexDirection: 'row',
  },
  typeButton: {
    backgroundColor: '#e9ecef',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
  },
  typeButtonSelected: {
    backgroundColor: '#2d5a27',
  },
  typeButtonText: {
    color: '#495057',
    fontSize: 14,
    fontWeight: '500',
  },
  typeButtonTextSelected: {
    color: '#fff',
  },
  publishBtn: {
    backgroundColor: '#2d5a27',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  publishBtnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  formFooter: {
    marginTop: 20,
    marginBottom: 40,
  },
  formFooterText: {
    fontSize: 12,
    color: '#6c757d',
    textAlign: 'center',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyStateIcon: {
    fontSize: 80,
    marginBottom: 20,
  },
  emptyStateText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#343a40',
    marginBottom: 10,
  },
  emptyStateSubtext: {
    fontSize: 16,
    color: '#6c757d',
    textAlign: 'center',
    marginBottom: 30,
  },
  emptyStateButton: {
    backgroundColor: '#2d5a27',
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyStateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  listingsContainer: {
    flex: 1,
    padding: 15,
  },
  listingCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  listingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  listingType: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#343a40',
    flex: 1,
  },
  listingPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2d5a27',
    backgroundColor: '#e8f5e8',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  listingQuartier: {
    fontSize: 14,
    color: '#6c757d',
    marginBottom: 10,
  },
  listingDescription: {
    fontSize: 15,
    color: '#495057',
    lineHeight: 22,
    marginBottom: 15,
  },
  listingFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  listingDate: {
    fontSize: 12,
    color: '#adb5bd',
  },
  contactButton: {
    backgroundColor: '#007bff',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
  },
  contactButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});

