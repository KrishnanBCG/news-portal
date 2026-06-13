
import "./Sidebar.css";
const sidebar = ({ open }: Props)  =>{
    return (        
    <>
    <div className={`sidebar ${open ? "open" : "close"}`}>
      <ul>
        <li>Dashboard</li>
        <li>Users</li>
        <li>Orders</li>
        <li>Settings</li>
      </ul>
    </div>
    </>
    )
}
export default sidebar;
interface Props {
  open: boolean;
}