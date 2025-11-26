import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  StyleSheet,
  Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Svg, { Line } from "react-native-svg";

type Note = {
  id: string;
  title: string;
  text: string;
  date: string;
};

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [search, setSearch] = useState("");

  const [screen, setScreen] = useState<"list" | "create" | "view" | "edit">(
    "list"
  );

  const [current, setCurrent] = useState<Note | null>(null);

  const [title, setTitle] = useState("");
  const [text, setText] = useState("");

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    const data = await AsyncStorage.getItem("NOTES");
    if (data) setNotes(JSON.parse(data));
  };

  const saveNotes = async (newNotes: Note[]) => {
    setNotes(newNotes);
    await AsyncStorage.setItem("NOTES", JSON.stringify(newNotes));
  };

  const createNote = () => {
    if (!title.trim()) {
      Alert.alert("Ошибка", "Введите заголовок");
      return;
    }

    const newNote: Note = {
      id: Date.now().toString(),
      title,
      text,
      date: new Date().toLocaleString(),
    };

    saveNotes([...notes, newNote]);

    resetFields();
    setScreen("list");
  };

  const updateNote = () => {
    if (!title.trim()) {
      Alert.alert("Ошибка", "Введите заголовок");
      return;
    }

    if (!current) return;

    const updated = notes.map((n) =>
      n.id === current.id ? { ...n, title, text } : n
    );

    saveNotes(updated);

    resetFields();
    setScreen("list");
  };

  const deleteNote = () => {
    if (!current) return;

    Alert.alert("Удалить заметку?", current.title, [
      { text: "Назад", style: "cancel" },
      {
        text: "Удалить",
        style: "destructive",
        onPress: () => {
          saveNotes(notes.filter((n) => n.id !== current.id));
          setScreen("list");
        },
      },
    ]);
  };

  const resetFields = () => {
    setTitle("");
    setText("");
    setCurrent(null);
  };

  const filteredNotes = notes.filter((n) =>
    n.title.toLowerCase().includes(search.toLowerCase())
  );

  if (screen === "create" || screen === "edit") {
    return (
      <View style={styles.container}>

        <TextInput
          style={styles.inputTitle}
          placeholder="Заголовок"
          value={title}
          onChangeText={setTitle}
        />

        <TextInput
          style={styles.inputText}
          placeholder="Текст"
          value={text}
          onChangeText={setText}
          multiline
        />

        <View style={styles.row}>
          <TouchableOpacity
            style={styles.saveBtn}
            onPress={screen === "create" ? createNote : updateNote}
          >
            <Text style={styles.saveBtnText}>
              {screen === "create" ? "Создать" : "Сохранить"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={() => {
              resetFields();
              setScreen("list");
            }}
          >
            <Text style={styles.cancelBtnText}>Назад</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (screen === "view" && current) {
    return (
      <View style={styles.container}>
        <Text style={styles.viewTitle}>{current.title}</Text>
        <Text style={styles.viewDate}>{current.date}</Text>
        <Text style={styles.viewText}>{current.text}</Text>

        <View style={styles.viewBtnRow}>
          <TouchableOpacity
            style={styles.viewBtn}
            onPress={() => {
              setTitle(current.title);
              setText(current.text);
              setScreen("edit");
            }}
          >
            <Text style={styles.viewBtnText}>Редактировать</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.viewBtnDelete} onPress={deleteNote}>
            <Text style={styles.viewBtnText}>Удалить</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.viewBtnCancel}
            onPress={() => setScreen("list")}
          >
            <Text style={styles.viewBtnText}>Назад</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.search}
        placeholder="Поиск..."
        value={search}
        onChangeText={setSearch}
      />

      <FlatList
        data={filteredNotes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.noteItem}
            onPress={() => {
              setCurrent(item);
              setScreen("view");
            }}
          >
            <Text style={styles.noteTitle}>{item.title}</Text>
            <Text style={styles.noteDate}>{item.date}</Text>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity
        style={styles.addBtn}
        onPress={() => setScreen("create")}
      >
        <Svg width={60} height={60} viewBox="0 0 50 50">
          <Line x1="25" y1="5" x2="25" y2="45" stroke="black" strokeWidth="6" />
          <Line x1="5" y1="25" x2="45" y2="25" stroke="black" strokeWidth="6" />
        </Svg>
      </TouchableOpacity>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },

  search: {
    marginTop: Platform.OS === "web" ? 60 : 40,
    marginBottom: 15,
    padding: 10,
    borderWidth: 1,
    borderRadius: 8,
  },

  noteItem: {
    padding: 15,
    borderWidth: 1,
    borderRadius: 10,
    marginBottom: 10,
  },
  noteTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  noteDate: {
    opacity: 0.6,
    marginTop: 5,
  },

  inputTitle: {
    marginTop: Platform.OS === "web" ? 60 : 40,
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    fontSize: 18,
  },
  inputText: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    height: 200,
    textAlignVertical: "top",
    fontSize: 16,
    marginBottom: 25,
  },

  row: {
    flexDirection: "row",
    gap: 10,
  },

  saveBtn: {
    flex: 1,
    backgroundColor: "black",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  saveBtnText: {
    color: "white",
    fontSize: 18,
  },

  cancelBtn: {
    flex: 1,
    backgroundColor: "#555",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  cancelBtnText: {
    color: "white",
    fontSize: 18,
  },

  viewTitle: {
    marginTop: Platform.OS === "web" ? 60 : 40,
    fontSize: 26,
    fontWeight: "700",
  },
  viewDate: {
    opacity: 0.6,
    marginVertical: 8,
  },
  viewText: {
    fontSize: 16,
    marginBottom: 30,
  },

  viewBtnRow: {
    flexDirection: "row",
    gap: 10,
  },
  viewBtn: {
    flex: 1,
    backgroundColor: "#333",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  viewBtnDelete: {
    flex: 1,
    backgroundColor: "#b00000",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  viewBtnCancel: {
    flex: 1,
    backgroundColor: "#666",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  viewBtnText: {
    color: "white",
    fontSize: 16,
  },

  addBtn: {
    position: "absolute",
    bottom: 70,
    right: 25,
  },
});
