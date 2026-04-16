import { useState } from 'react';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonButtons, IonBackButton, IonButton, IonIcon, IonImg,
  IonToast, IonSpinner
} from '@ionic/react';
import { mic, micOff, camera, download } from 'ionicons/icons';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Filesystem, Directory } from '@capacitor/filesystem';

const Foto: React.FC = () => {
    const [isEscuchando, setIsEscuchando] = useState<boolean>(false);
    const [escuchado, setEscuchado] = useState<string>('');
    const [foto, setFoto] = useState<string | null>(null);
    const [rutaReal, setRutaReal] = useState<string | null>(null);
    const [log, setLogs] = useState<string[]>([]);
    const [guardando, setGuardando] = useState<boolean>(false);

    // Para mostrar los logs en pantalla
    const setLog = (t: string) => {
        setLogs(p => [t, ...p])
    }

    // Al hacer click en el botón
    const toggle = async (intento: number = 1) => {
        // A veces no escucha y se cierra el micrófono rápido
        // escuchamos varias veces para que tenga mas posibilidades de escuchar
        if (intento >= 3){
            setLog("no se ha podido escuchar")
            setIsEscuchando(false)
            return;
        }

        // Si ya está activado, se desactiva y cierra el micro
        if (isEscuchando) {
            await SpeechRecognition.stop();
            setIsEscuchando(false);
            setLog('micro apagado');
            return;
        }

        setIsEscuchando(true);

        try {
            await SpeechRecognition.requestPermissions();
            
            // Escucha en ESPAÑOL CASTELLANO
            const result = await SpeechRecognition.start({
                language: 'es-ES',
                popup: false,
                prompt: "Di foto"
            });
            
            if (result && result.matches && result.matches.length > 0) {
                let match = result.matches[0]
                setEscuchado(match);
                setLog('texto escuchado');
                if (match === 'foto'){
                    setLog("ha dicho foto")
                    sacarFoto();
                }
            }
            
            setIsEscuchando(false);
        } catch (error: any) {
            setIsEscuchando(false);
            if (error.message.includes('understand') || error.message.includes('No match')) return toggle(intento + 1);
            setLog(error)
            console.error(error);
            setLog('Error: ' + error);
        }
    };

    // Sacar foto
    const sacarFoto = async () => {
        try {
            const foto = await Camera.getPhoto({
                resultType: CameraResultType.Uri,
                source: CameraSource.Camera,
                quality: 90
            });
            // Guardar webPath (para mostrar en pantalla) y path (para guardar la imagen)
            setFoto(foto.webPath!);
            setRutaReal(foto.path!);
            setLog('foto sacada');
        } catch (error) {
            setLog('error al tomar foto');
        }
    };

    // Guardar Foto
    const guardarFoto = async () => {
        if (!rutaReal) {
            setLog("No hay ruta real de la foto");
            return;
        }

        try {
            const fileName = `foto_${Date.now()}.jpg`;

            // Primero leemos la foto en path
            const file = await Filesystem.readFile({
                path: rutaReal
            });

            // Creamos un archivo con esa misma información en la carpeta Documentos
            const r = await Filesystem.writeFile({
                path: fileName,
                data: file.data,
                directory: Directory.Documents
            });

            setLog(`La foto se ha guardado correctamente en: ${ r.uri }`);

        } catch (error) {
            console.error(error);
            setLog("Error al guardar foto: " + error);
        }
    };



    return (
        <IonPage>
            <IonHeader>
                <IonToolbar>
                    <IonButtons slot="start">
                        <IonBackButton defaultHref="/home" />
                    </IonButtons>
                    <IonTitle>Voz</IonTitle>
                </IonToolbar>
            </IonHeader>
            <IonContent>
                <section style={{padding: "10px"}}>
                    {/* Botón escuchar */}
                    <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                        <IonButton
                            expand="block"
                            size="large"
                            color={isEscuchando ? 'danger' : 'primary'}
                            onClick={() => toggle()}
                        >
                        <IonIcon slot="start" icon={isEscuchando ? micOff : mic} />
                        {isEscuchando ? 'Escuchando...' : 'Iniciar Reconocimiento de Voz'}
                        </IonButton>
                    </div>
                    
                    {/* Feedback de lo escuchado */}
                    {escuchado && (
                        <div style={{
                        marginTop: '1rem',
                        padding: '1rem',
                        borderRadius: '8px',
                        background: '#f0f0f0',
                        textAlign: 'center'
                        }}>
                        <strong>Detectado:</strong>
                        <p style={{ marginTop: '8px' }}>"{escuchado}"</p>
                        </div>
                    )}

                    {/* Imagen y botón de guardar imagen */}
                    {foto && (
                        <div style={{ marginTop: '1rem' }}>
                        <IonImg src={foto} style={{ borderRadius: '8px' }} />
                        <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                            <IonButton onClick={guardarFoto} disabled={guardando}>
                            {guardando ? <IonSpinner name="crescent" /> : <IonIcon slot="start" icon={download} />}
                            {guardando ? 'Guardando...' : 'Guardar Foto'}
                            </IonButton>
                        </div>
                        </div>
                    )}

                    {/* Logs */}
                    {log.length > 0 && (
                        <div style={{
                        marginTop: '1rem',
                        padding: '1rem',
                        borderRadius: '8px',
                        background: '#f0f0f0',
                        textAlign: 'center'
                        }}>
                        <strong>Logs</strong>
                        <div style={{textAlign: 'left', marginTop: '8px', fontFamily: 'monospace'}}>
                            {log.map((v, i) => <p style={{ margin: '0px' }}><b style={{marginRight: '2px'}}>$</b>{v}</p>)}
                        </div>
                        </div>
                    )}
                </section>
            </IonContent>
        </IonPage>
    );
};

export default Foto;