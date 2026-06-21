import { useParams } from 'react-router-dom';
import InspectionList from './InspectionList';
import InspectionDetail from './InspectionDetail';

export default function Inspection() {
  const { id } = useParams();
  
  return id ? <InspectionDetail /> : <InspectionList />;
}
