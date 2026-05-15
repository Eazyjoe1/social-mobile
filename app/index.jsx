import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// CRITICAL LEARNING POINT: 
// If using an Android Emulator, 'localhost' points to the emulator itself, not your computer.
// You must use '10.0.2.2' for Android Emulators, or your computer's actual Wi-Fi IP address for physical devices.
const API_URL = 'http://10.67.53.6:3000/api/posts'; // Change to your IP (e.g., 192.168.1.5) if testing on a real phone

export default function App() {
  // State Decisions:
  // 'posts' holds the array of data from the server.
  // 'newContent' holds the text the user is currently typing.
  const [posts, setPosts] = useState([]);
  const [newContent, setNewContent] = useState('');

  // useEffect triggers the fetch operation exactly once when the app loads.
  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setPosts(data);
    } catch (error) {
      console.error("Error fetching posts:", error);
    }
  };

  const handleCreatePost = async () => {
    if (newContent.trim() === '') return; // Prevent empty posts

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ author: 'Student', content: newContent }),
      });
      
      const createdPost = await response.json();
      
      // Update UI: Add the new post to the top of the existing list in memory
      // This prevents needing to re-fetch the entire list from the server
      setPosts([createdPost, ...posts]);
      setNewContent(''); // Clear the input field
    } catch (error) {
      console.error("Error creating post:", error);
    }
  };

  // Component Decision: Extracting the UI for a single post makes the FlatList cleaner.
  const renderPost = ({ item }) => (
    <View style={styles.postCard}>
      <Text style={styles.author}>{item.author}</Text>
      <Text style={styles.content}>{item.content}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardContainer}
      >
        <Text style={styles.headerTitle}>MyFeed</Text>

        {/* Input Area */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="What's on your mind?"
            value={newContent}
            onChangeText={setNewContent}
            multiline
          />
          <TouchableOpacity style={styles.button} onPress={handleCreatePost}>
            <Text style={styles.buttonText}>Post</Text>
          </TouchableOpacity>
        </View>

        {/* Feed Area */}
        {/* FlatList is used instead of ScrollView because it only renders items currently on screen, saving memory. */}
        <FlatList
          data={posts}
          keyExtractor={(item) => item.id}
          renderItem={renderPost}
          contentContainerStyle={styles.listContainer}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Styling Decisions: Basic Flexbox layout to teach alignment and spacing.
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2f5' },
  keyboardContainer: { flex: 1 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginVertical: 20 },
  inputContainer: { flexDirection: 'row', padding: 15, backgroundColor: '#fff', marginBottom: 10, elevation: 2 },
  input: { flex: 1, borderWidth: 1, borderColor: '#ddd', borderRadius: 20, paddingHorizontal: 15, paddingTop: 10, paddingBottom: 10, minHeight: 40 },
  button: { marginLeft: 10, backgroundColor: '#007bff', borderRadius: 20, paddingHorizontal: 20, justifyContent: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold' },
  listContainer: { paddingHorizontal: 15 },
  postCard: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 10, elevation: 1 },
  author: { fontWeight: 'bold', marginBottom: 5, color: '#333' },
  content: { fontSize: 16, color: '#444' },
});