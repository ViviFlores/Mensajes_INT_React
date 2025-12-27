import React from 'react'
import { View } from 'react-native'
import { IconButton, Text } from 'react-native-paper'
import { styles } from '../theme/appStyles'

export const MessageComponent = () => {
    return (
        <View style={styles.containerMessage}>
            <View>
                <Text variant='labelLarge'>Para: Ariel Ron</Text>
                <Text variant='bodyMedium'>Asunto: Reunión cursos</Text>
            </View>
            <View style={styles.icon}>
                <IconButton
                    icon="email-open"
                    size={30} />
            </View>
        </View>

    )
}
