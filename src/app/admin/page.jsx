import AdminDashboard from '../../components/admin/AdminDashboard';
import './styles.css';

export const metadata = {
  title:'Admin',
  robots:{index:false,follow:false},
  alternates:{canonical:'/admin'}
};
export default function AdminPage() {return <AdminDashboard/>;}
