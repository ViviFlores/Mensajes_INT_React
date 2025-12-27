import React, { useEffect, useState } from 'react'
import { View } from 'react-native'
import { Avatar, Button, Divider, FAB, IconButton, Modal, Portal, Text, TextInput } from 'react-native-paper'
import { styles } from '../theme/appStyles'
import firebase, { updateProfile } from 'firebase/auth';
import { auth, dbRealtime } from '../configs/firebaseConfig';
import { FlatList } from 'react-native-gesture-handler';
import { Item } from 'react-native-paper/lib/typescript/components/Drawer/Drawer';
import { MessageComponent } from '../components/MessageComponent';
import { NewMessageComponent } from '../components/NewMessageComponent';
import { onValue, ref } from 'firebase/database';

//interface para la información del usuario autenticado
interface User {
    name: string;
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
        name: ""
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
        setUserAuth(auth.currentUser); //usuario autenticado
        setUser({ name: userAuth?.displayName ?? "" })

        //llamar a la función para obtener los mensajes
        getAllMessages();
    }, [])

    //método para la captura de datos por teclado - antualizar el estado del usuario
    const handleInputChange = (key: string, value: string) => {
        setUser({ ...user, [key]: value })
    }

    //función para actualizar los datos del usuario autenticado
    const handleUpdateUser = async () => {
        await updateProfile(userAuth!, { displayName: user.name })
        setShowModal(false);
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

    return (
        <>
            <View style={styles.containerHome}>
                <View style={styles.headerHome}>
                    <Avatar.Text label='AR' size={50} />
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
                        renderItem={({ item }) => <MessageComponent message={item}/>}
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
                        <TextInput
                            mode='outlined'
                            label="Nombre"
                            value={userAuth?.displayName!}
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
