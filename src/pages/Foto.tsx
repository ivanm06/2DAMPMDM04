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
    const [isEscuchando, setIsEscuchando] = useState(false);
    const [escuchado, setEscuchado] = useState('');
    const [foto, setFoto] = useState<string | null>(null);
    const [log, setLogs] = useState<string[]>([]);
    const [guardando, setGuardando] = useState(false);

    const setLog = (t: string) => {
        setLogs(p => [t, ...p])
    }

    const toggle = async (intento: number = 1) => {
        if (intento >= 3){
            setLog("no se ha podido escuchar")
            setIsEscuchando(false)
            return;
        }
        if (isEscuchando) {
            await SpeechRecognition.stop();
            setIsEscuchando(false);
            setLog('micro apagado');
            return;
        }

        setIsEscuchando(true);

        try {
            await SpeechRecognition.requestPermissions();
            
            const result = await SpeechRecognition.start({
                language: 'es-ES'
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
            //if(error.includes("understand")) toggle();
            console.error(error);
            setLog('Error: ' + error);
        }
    };

    const sacarFoto = async () => {
        try {
            const foto = await Camera.getPhoto({
                resultType: CameraResultType.DataUrl,
                source: CameraSource.Camera,
                quality: 90
            });
            
            setFoto(foto.dataUrl!);
            setLog('foto sacad');
        } catch (error) {
            setLog('error al tomar foto');
        }
    };

    const guardarFoto = async () => {
        if (!foto) return;

        setGuardando(true);
        try {
            const base64Data = foto.split(',')[1];
            const fileName = `foto_${Date.now()}.jpg`;
            
            const result = await Filesystem.writeFile({
                path: fileName,
                data: base64Data,
                directory: Directory.Documents
            });
            
            setLog(`La foto se ha guardado correctamente en: ${ result.uri }`);
        } catch (error) {
            setLog('error al guardar foto');
        } finally {
            setGuardando(false);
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