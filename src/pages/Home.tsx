import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/react';
import './Home.css';
import { useHistory } from 'react-router';

const Home: React.FC = () => {
  // Usamos useHistory para después poder volver atrás con el menú superior
  const history = useHistory();

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Home</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <IonHeader collapse="condense">
          <IonToolbar>
            <IonTitle size="large">Home</IonTitle>
          </IonToolbar>
        </IonHeader>
        <div className='center'>
          <a onClick={() => history.push('/foto')} style={{ cursor: 'pointer' }}>Voz</a>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Home;
