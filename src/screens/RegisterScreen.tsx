//rafc
import React, { useState } from 'react'
import { View } from 'react-native'
import { Button, Snackbar, Text, TextInput } from 'react-native-paper'
import { styles } from '../theme/appStyles'
import { auth } from '../configs/firebaseConfig';
import { createUserWithEmailAndPassword } from "firebase/auth";
import { CommonActions, useNavigation } from '@react-navigation/native';

//interface formulario de registro
interface FormRegister {
    email: string;
    password: string;
}

//interface para mensajes dinámicos
interface Message {
    visible: boolean;
    text: string;
    color: string;
}

export const RegisterScreen = () => {
    //hook usestate para el estado del formulario
    const [formRegister, setFormRegister] = useState<FormRegister>({
        email: "",
        password: ""
    });

    //hook usestate para el estado del snackbar
    const [showMessage, setShowMessage] = useState<Message>({
        visible: false,
        text: "",
        color: ""
    });

    //hook useNavigation para la navegación entre pantallas
    const navigation = useNavigation();

    //función para actualizar el estado del formulario
    const handleInputChange = (key: string, value: string): void => {
        setFormRegister({ ...formRegister, [key]: value });
    }

    //función para registrar usuarios
    const handleRegister = async () => {
        //Validar datos del formulario
        if (formRegister.email === "" || formRegister.password === "") {
            setShowMessage({
                visible: true,
                text: "Completa todos los campos",
                color: "#7D2715"
            });
            return;
        }
        //console.log(formRegister);
        try {
            const response = await createUserWithEmailAndPassword(
                auth,
                formRegister.email,
                formRegister.password
            )
            //console.log(response);
            setShowMessage({
                visible: true,
                text: "Registro exitoso",
                color: "#166B19"
            });
            //limpiar formulario
            setFormRegister({
                email: "",
                password: ""
            });

        } catch (error) {
            console.log(error);

        }
    }

    return (
        <View style={styles.container}>
            <Text style={styles.text}>Regístrate</Text>
            <TextInput
                mode="outlined"
                label="Correo Electrónico"
                placeholder="Ingresa tu correo"
                style={styles.inputs}
                value={formRegister.email}
                onChangeText={(value) => handleInputChange("email", value)}
            />
            <TextInput
                mode="outlined"
                label="Contraseña"
                placeholder="Ingresa tu contraseña"
                secureTextEntry
                style={styles.inputs}
                value={formRegister.password}
                onChangeText={(value) => handleInputChange("password", value)}
            />
            <Button
                mode="contained"
                onPress={handleRegister}
                style={styles.button}>
                Iniciar
            </Button>
            <Text style={styles.textRedirect}
                onPress={() => navigation.dispatch(CommonActions.navigate({ name: 'Login' }))}>
                Ya tienes una cuenta? Inicia sesión
            </Text>
            <Snackbar
                visible={showMessage.visible}
                onDismiss={() => setShowMessage({ ...showMessage, visible: false })}
                style={{ backgroundColor: showMessage.color }}>
                {showMessage.text}
            </Snackbar>
        </View>
    )
}
