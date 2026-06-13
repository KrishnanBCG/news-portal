import { useState } from 'react'
import './Toolbar.css'
import Sidebar from '../Sidebar/Sidebar';

export default function Toolbar() {

    const [showProfile, setShowProfile] = useState(false);
    const [open , setOpen] = useState(false);
    return (
        <>
        <div className="toolbar">
            {/* Left */}
            <div className="toolbar-left">
                <span className="menu" onClick={() => setOpen(!open)}>☰</span>
            </div>

            {/* Center */}
            <div className="toolbar-center">
                <input type="text" placeholder="Search..." />
            </div>

            {/* Right */}
            <div className="toolbar-right">
                {/* <span className="icon">🔔</span>
                <span className="icon">⚙️</span> */}
                <img
                    src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
                    alt="profile"
                    className="avatar"
                    onClick={() => {
                        setShowProfile(!showProfile)
                    }}
                />
            </div>

            {showProfile && (
                <div className="dropdown">
                    <div className="dropdown-item">My Profile</div>
                    <div className="dropdown-item">Settings</div>
                    <div className="dropdown-item logout">Logout</div>
                </div>
            )}
        </div>
        <Sidebar open={open} />
        </>
    )
}