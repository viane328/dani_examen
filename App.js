import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, TextInput, View, FlatList, Alert, Pressable, Modal } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [tarea, setTarea] = useState('');
  const [tareas, setTareas] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [tareaEditando, setTareaEditando] = useState(null);
  const [textoEditado, setTextoEditado] = useState('');

  const cargarTareas = async () => {
    try {
      const tareasGuardadas = await AsyncStorage.getItem('Tareas');
      if (tareasGuardadas) setTareas(JSON.parse(tareasGuardadas));
    } catch (error) {
      console.error('Error al cargar las tareas:', error);
    }
  };

  useEffect(() => {
    cargarTareas();
  }, []);

  const guardarTareas = async (nuevasTareas) => {
    try {
      await AsyncStorage.setItem('Tareas', JSON.stringify(nuevasTareas));
    } catch (error) {
      console.error('Error al guardar las tareas:', error);
    }
  };

  const agregarTarea = () => {
    if (tarea.trim() === '') return;
    const nuevasTareas = [...tareas, { id: Date.now().toString(), texto: tarea, completed: false }];
    setTareas(nuevasTareas);
    guardarTareas(nuevasTareas);
    setTarea('');
  };

  const toggleTareaCompletada = (id) => {
    const nuevasTareas = tareas.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    setTareas(nuevasTareas);
    guardarTareas(nuevasTareas);
  };

  const eliminarTarea = (id) => {
    Alert.alert(
      'Confirmar eliminación',
      '¿Seguro quieres eliminar esta tarea?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => {
          const nuevasTareas = tareas.filter(t => t.id !== id);
          setTareas(nuevasTareas);
          guardarTareas(nuevasTareas);
        }}
      ]
    );
  };

  const abrirModalEditar = (item) => {
    setTareaEditando(item);
    setTextoEditado(item.texto);
    setModalVisible(true);
  };

  const guardarEdicion = () => {
    if (!textoEditado.trim()) return;
    const nuevasTareas = tareas.map(t => t.id === tareaEditando.id ? { ...t, texto: textoEditado } : t);
    setTareas(nuevasTareas);
    guardarTareas(nuevasTareas);
    setModalVisible(false);
    setTareaEditando(null);
    setTextoEditado('');
  };

  const eliminarTareasCompletadas = () => {
    Alert.alert(
      'Confirmar eliminación',
      '¿Seguro quieres eliminar todas las tareas completadas?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => {
          const nuevasTareas = tareas.filter(t => !t.completed);
          setTareas(nuevasTareas);
          guardarTareas(nuevasTareas);
        }}
      ]
    );
  };

  const hayCompletadas = tareas.some(t => t.completed);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mi lista de Tareas✨✨</Text>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.textInput}
          placeholder="Agregar nueva tarea ✨"
          value={tarea}
          onChangeText={setTarea}
        />
        <Pressable style={styles.botonAgregar} onPress={agregarTarea}>
          <Text style={styles.botonTexto}>Agregar</Text>
        </Pressable>
      </View>

      {hayCompletadas && (
        <Pressable style={styles.botonEliminarCompletadas} onPress={eliminarTareasCompletadas}>
          <Text style={styles.botonTexto}>Eliminar tareas completadas</Text>
        </Pressable>
      )}

      <FlatList
        data={tareas}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingBottom: 120 }}
        renderItem={({ item }) => (
          <View style={styles.taskRow}>
            <Pressable
              style={[
                styles.checkbox,
                { backgroundColor: item.completed ? '#7dc8fa' : '#fff' }
              ]}
              onPress={() => toggleTareaCompletada(item.id)}
            />

            <Text style={[styles.taskText, item.completed && styles.completedText]}>
              {item.texto}
            </Text>

            <Pressable style={styles.botonEditar} onPress={() => abrirModalEditar(item)}>
              <Text style={styles.botonTexto}>Editar</Text>
            </Pressable>

            <Pressable style={styles.botonEliminar} onPress={() => eliminarTarea(item.id)}>
              <Text style={styles.botonTexto}>Eliminar</Text>
            </Pressable>
          </View>
        )}
        ListEmptyComponent={<Text style={{ marginTop: 20 }}>No hay tareas Yeiiii.</Text>}
        style={styles.flatList}
      />

      {/* Modal de edición */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Editar tarea</Text>
            <TextInput
              style={styles.modalInput}
              value={textoEditado}
              onChangeText={setTextoEditado}
            />
            <View style={styles.modalButtons}>
              <Pressable style={[styles.boton, { backgroundColor: '#7dc8fa' }]} onPress={guardarEdicion}>
                <Text style={styles.botonTexto}>Guardar</Text>
              </Pressable>
              <Pressable style={[styles.boton, { backgroundColor: '#ffb3c0' }]} onPress={() => setModalVisible(false)}>
                <Text style={styles.botonTexto}>Cancelar</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 50,
  },
  title: {
    fontSize: 24,
    marginBottom: 16,
    color: '#333', 
  },
  inputRow: {
    flexDirection: 'row',
    marginBottom: 16,
    width: '90%',
  },
  textInput: {
    borderWidth: 2,
    borderColor: '#EEE', 
    padding: 8,
    flex: 1,
    borderRadius: 8,
    backgroundColor: '#FFF', 
  },
  botonAgregar: {
    marginLeft: 8,
    backgroundColor: '#7dc8fa', 
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  botonEliminarCompletadas: {
    backgroundColor: '#ffb3c0', 
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  botonTexto: {
    color: '#fff',
    fontWeight: 'bold',
  },
  flatList: {
    width: '90%',
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE', 
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#7dc8fa',
    marginRight: 12,
  },
  taskText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: '#AAA', 
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#FFF', 
    padding: 20,
    borderRadius: 12,
    width: '80%',
  },
  modalTitle: {
    fontSize: 20,
    marginBottom: 12,
    color: '#333',
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#EEE',
    borderRadius: 8,
    padding: 8,
    marginBottom: 20,
    backgroundColor: '#FFF',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  botonEditar: {
    backgroundColor: '#7dc8fa',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginLeft: 5,
  },
  botonEliminar: {
    backgroundColor: '#ffb3c0',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginLeft: 5,
  },
  boton: {
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginLeft: 5,
  },
});
