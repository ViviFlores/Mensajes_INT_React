import React, { useEffect, useState } from 'react'
import { View } from 'react-native'
import { Avatar, Button, Divider, FAB, IconButton, Modal, Portal, Text, TextInput } from 'react-native-paper'
import { styles } from '../theme/appStyles'
import firebase, { signOut, updateProfile } from 'firebase/auth';
import { auth, dbRealtime, storage } from '../configs/firebaseConfig';
import { FlatList } from 'react-native-gesture-handler';
import { MessageComponent } from '../components/MessageComponent';
import { NewMessageComponent } from '../components/NewMessageComponent';
import { onValue, ref } from 'firebase/database';
import { CommonActions, useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { ref as refStorage, uploadBytes, getDownloadURL } from 'firebase/storage';

//interface para la información del usuario autenticado
interface User {
    name: string;
    photo: string;   //Añadiendo la url local
}

//interface para los datos de los mensajes
export interface Message {
    id: string;
    to: string;
    subject: string;
    message: string;
}

export const HomeScreen = () => {

    //hook useState para trabajar con la información del usuario autenticado
    const [user, setUser] = useState<User>({
        name: "",
        photo: ""
    });

    //hook useState para el estado del modal
    const [showModal, setShowModal] = useState<boolean>(false);

    //hook useState para establecer la interface del usuario autenticado
    const [userAuth, setUserAuth] = useState<firebase.User | null>(null);

    //hook useState para le estado de los mensajes
    const [messages, setMessages] = useState<Message[]>([]);

    //hook useState para el estado del modal Message
    const [showModalMessage, setShowModalMessage] = useState<boolean>(false);

    //hook useEffect para obtener la información del usuario autenticado
    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((currentUser) => {
            if (currentUser) {
                setUserAuth(currentUser); //usuario autenticado
                setUser({
                    name: currentUser?.displayName ?? "",
                    photo: currentUser?.photoURL ?? ""
                })
            }
        });
        //llamar a la función para obtener los mensajes
        getAllMessages();
        return unsubscribe  //limpiar listener al salir
    }, []);

    //hook useNavigation para la navegación entre pantallas
    const navigation = useNavigation();

    //Función para seleccionar la imagen desde el dispositivo
    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.5
        });

        if (!result.canceled) {
            setUser({ ...user, photo: result.assets[0].uri });

        }
    }

    //Función para abrir la cámara y tomar una foto
    const takePhoto = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            alert('Se requieren permisos para usar la cámara');
            return;
        }

        let result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.5
        });

        if (!result.canceled) {
            setUser({ ...user, photo: result.assets[0].uri });

        }
    }

    //Función para subir la imagen en firebase storage
    const uploadImage = async (uri: string) => {
        const response = await fetch(uri);
        const blob = await response.blob();
        const fileRef = refStorage(storage, `avatars/${userAuth?.uid}`);
        await uploadBytes(fileRef, blob);
        return await getDownloadURL(fileRef);
    }

    //Función para la captura de datos por teclado - antualizar el estado del usuario
    const handleInputChange = (key: string, value: string) => {
        setUser({ ...user, [key]: value })
    }

    //función para actualizar los datos del usuario autenticado
    const handleUpdateUser = async () => {
        let photoURL = userAuth?.photoURL;
        if (user.photo && user.photo !== userAuth?.photoURL) {
            photoURL = await uploadImage(user.photo);
        }
        await updateProfile(userAuth!, {
            displayName: user.name,
            photoURL: photoURL
        })
        setShowModal(false);
        alert("Perfil actualizado correctamente");
    }

    //Función para acceder a la lista de mensajes
    const getAllMessages = () => {
        //Colocar la referencia a la BDD
        const dbRef = ref(dbRealtime, "messages");
        onValue(dbRef, (snapshot) => { //snapshot captura los datos
            const data = snapshot.val(); //.val() obtiene los valores en un formato esperado
            const getKeys = Object.keys(data); //obtener las llaves de cada registro
            //Crear un arreglo para almacenar los mensajes
            const listMessages: Message[] = [];
            //Recorrer cada key de cada mensaje
            getKeys.forEach((key) => {
                const value = { ...data[key], id: key }
                listMessages.push(value);
            })
            //actualizar el estado del arreglo de mensajes
            setMessages(listMessages);
        })
    }

    //Función para cerrar sesión
    const handleSignOut = async () => {
        try {
            await signOut(auth);
            //Resetear todas los screens de navegación
            navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'Login' }] }));
            setShowModal(false);
        } catch (error) {
            console.log(error);
        }
    }

    return (
        <>
            <View style={styles.containerHome}>
                <View style={styles.headerHome}>
                    {user.photo? (
                        <Avatar.Image size={50} source={{ uri: user.photo }} />
                    ) : (
                        <Avatar.Text label='AR' size={50} />
                    )}
                    <View>
                        <Text variant='bodySmall'>Bienvenido</Text>
                        <Text variant='labelLarge'>{userAuth?.displayName}</Text>
                    </View>
                    <View style={styles.icon}>
                        <IconButton
                            icon="account-cog"
                            size={30}
                            mode="contained"
                            onPress={() => setShowModal(true)} />
                    </View>
                </View>
                <View>
                    <FlatList
                        data={messages}
                        renderItem={({ item }) => <MessageComponent message={item} />}
                        keyExtractor={item => item.id}
                    />
                </View>
                <Portal>
                    <Modal visible={showModal} onDismiss={() => setShowModal(false)} contentContainerStyle={styles.modal}>
                        <View style={styles.headerModal}>
                            <Text variant='headlineMedium'>Mi Perfil</Text>
                            <View style={styles.icon}>
                                <IconButton
                                    icon="close-circle"
                                    size={25}
                                    onPress={() => setShowModal(false)} />
                            </View>
                        </View>
                        <Divider bold={true} />
                        <View style={styles.containerImage}>
                            {user.photo? (
                                <Avatar.Image size={100} source={{ uri: user.photo }} />
                            ) : (
                                <Avatar.Icon size={100} icon="account" />
                            )}
                            <View style={styles.containerIcons}>
                                <IconButton
                                    icon='image-album'
                                    mode='contained-tonal'
                                    size={25}
                                    onPress={pickImage}
                                />
                                <IconButton
                                    icon='camera'
                                    mode='contained-tonal'
                                    size={25}
                                    onPress={takePhoto}
                                />
                            </View>
                            <Text variant='labelSmall'>Cambiar foto de perfil</Text>
                        </View>
                        <TextInput
                            mode='outlined'
                            label="Nombre"
                            value={user.name}
                            onChangeText={(value) => handleInputChange("name", value)}
                        />
                        <TextInput
                            mode='outlined'
                            label="Correo Electrónico"
                            value={userAuth?.email!}
                            disabled
                        />
                        <Button mode='contained' onPress={handleUpdateUser}>
                            Actualizar
                        </Button>
                        <View style={styles.iconSingOut}>
                            <IconButton icon="logout"
                                mode='contained'
                                size={30}
                                onPress={handleSignOut} />
                        </View>
                    </Modal>
                </Portal>
            </View>
            <FAB
                icon="plus"
                style={styles.fab}
                onPress={() => setShowModalMessage(true)}
            />
            <NewMessageComponent
                visible={showModalMessage}
                hideModal={() => setShowModalMessage(false)} />
        </>

    )
}
