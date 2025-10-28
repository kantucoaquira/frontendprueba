import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
    FaTachometerAlt,
    FaUsers,
    FaBuilding,
    FaGraduationCap,
    FaChartLine,
    FaCalendarAlt,
    FaUserCheck,
    FaChevronDown,
    FaChevronRight,
    FaCalendarDay,
    FaUsersCog,
    FaUserFriends,
    FaClipboardCheck,
    FaCog,
    FaUserShield,
    FaFileExcel,
    FaChartBar,
    FaUserTie,
    FaListAlt,
    FaUserPlus,
    FaSpinner
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { menuService } from '../services/menuService';

// Mapeo de iconos (Se mantiene sin cambios)
const iconMap = {
    'fa-tachometer-alt': FaTachometerAlt,
    'fa-users': FaUsers,
    'fa-building': FaBuilding,
    'fa-university': FaGraduationCap,
    'fa-graduation-cap': FaGraduationCap,
    'fa-chart-line': FaChartLine,
    'fa-calendar-alt': FaCalendarAlt,
    'fa-user-check': FaUserCheck,
    'fa-calendar-day': FaCalendarDay,
    'fa-users-cog': FaUsersCog,
    'fa-user-friends': FaUserFriends,
    'fa-clipboard-check': FaClipboardCheck,
    'fa-cog': FaCog,
    'fa-user-shield': FaUserShield,
    'fa-file-excel': FaFileExcel,
    'fa-chart-bar': FaChartBar,
    'fa-user-tie': FaUserTie,
    'fa-list-alt': FaListAlt,
    'fa-user-plus': FaUserPlus,
    'fa-chart-pie': FaChartLine
};

const Sidebar = () => {
    const { user } = useAuth();
    const location = useLocation();
    const [menuData, setMenuData] = useState([]);
    const [loading, setLoading] = useState(true);
    // expandedGroups ahora solo debe almacenar el ID del grupo abierto
    const [expandedGroups, setExpandedGroups] = useState({});

    useEffect(() => {
        const loadMenu = async () => {
            if (!user) {
                setMenuData([]);
                setLoading(false);
                return;
            }

            try {
                const menuItems = await menuService.getMenuByUser(user.user);
                setMenuData(menuItems);

                // **LÓGICA MEJORADA DE INICIALIZACIÓN (Solo el primero abierto)**
                const firstGroupWithItems = menuItems.find(group =>
                    group.items && group.items.length > 0
                );

                // Inicializa el estado para que solo el primer grupo esté abierto
                const initialExpanded = {};
                if (firstGroupWithItems) {
                    initialExpanded[firstGroupWithItems.id] = true;
                }
                setExpandedGroups(initialExpanded);

            } catch (error) {
                console.error('Error cargando menú:', error);
                setMenuData([]);
            } finally {
                setLoading(false);
            }
        };

        loadMenu();
    }, [user]);

    // Función para determinar si un item está activo
    const isItemActive = (itemPath) => {
        return location.pathname === itemPath;
    };

    // Función para determinar si un grupo tiene algún item activo
    const hasActiveItem = (group) => {
        if (!group.items) return false;
        return group.items.some(item => isItemActive(item.path));
    };

    /**
     * Lógica para el modo acordeón:
     * 1. Solo un grupo puede estar abierto a la vez.
     * 2. Si el grupo clickeado ya está abierto, se mantiene abierto (no se cierra,
     * cumpliendo la regla de "siempre uno desplegado").
     * 3. Si el grupo clickeado está cerrado, se abre y todos los demás se cierran.
     */
    const toggleGroup = (groupId) => {
        setExpandedGroups(prev => {
            const isCurrentlyExpanded = prev[groupId];

            // Regla: Si intenta cerrar el único grupo expandido, lo mantiene abierto.
            if (isCurrentlyExpanded) {
                return prev;
            }

            // Regla: Si está cerrado, lo abre y cierra todos los demás (modo acordeón).
            const newState = {};
            menuData.forEach(group => {
                // Solo el grupo clickeado se establece a 'true'
                newState[group.id] = (group.id === groupId);
            });
            return newState;
        });
    };

    const getIconComponent = (iconName) => {
        if (!iconName) return <FaChartLine className="nav-icon" />;

        const cleanIconName = iconName.replace('fa-', '');
        const IconComponent = iconMap[iconName] || iconMap[cleanIconName] || FaChartLine;
        return <IconComponent className="nav-icon" />;
    };

    /**
     * Efecto para expandir automáticamente el grupo que contiene la ruta activa.
     * Prioriza la ruta activa sobre el estado actual.
     */
    useEffect(() => {
        if (menuData.length === 0) return;

        let activeGroupId = null;

        // 1. Buscar el grupo que contiene la ruta activa
        for (const group of menuData) {
            if (group.items && group.items.some(item => isItemActive(item.path))) {
                activeGroupId = group.id;
                break;
            }
        }

        setExpandedGroups(prev => {
            // Si se encontró un grupo activo, SOLO ese debe estar abierto (Acordeón + Active)
            if (activeGroupId) {
                // Si ya está abierto, no hacemos nada para evitar renderizados innecesarios
                if (prev[activeGroupId]) {
                    return prev;
                }

                const newState = {};
                menuData.forEach(group => {
                    newState[group.id] = (group.id === activeGroupId);
                });
                return newState;
            }

            // Si NO se encontró un grupo activo, MANTENER el estado actual (siempre hay 1 abierto por loadMenu/toggleGroup)
            return prev;
        });

    }, [location.pathname, menuData]);

    if (loading) {
        return (
            <aside className="sidebar">
                <div className="sidebar-loading">
                    <FaSpinner className="spinner" />
                    <span>Cargando menú...</span>
                </div>
            </aside>
        );
    }

    return (
        <aside className="sidebar">
            <nav className="sidebar-nav">
                <ul>
                    {menuData.length === 0 ? (
                        <li>
                            <div className="nav-link" style={{ color: '#95a5a6', justifyContent: 'center' }}>
                                Sin accesos
                            </div>
                        </li>
                    ) : (
                        menuData.map((group) => (
                            <li key={group.id}>
                                {group.items && group.items.length > 0 ? (
                                    <div className="nav-group">
                                        <div
                                            className={`nav-link nav-group-header ${hasActiveItem(group) ? 'group-active' : ''}`}
                                            onClick={() => toggleGroup(group.id)}
                                            style={{ cursor: 'pointer', justifyContent: 'space-between' }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                {getIconComponent(group.icon)}
                                                <span>{group.name}</span>
                                            </div>
                                            {expandedGroups[group.id] ?
                                                <FaChevronDown size={12} /> :
                                                <FaChevronRight size={12} />
                                            }
                                        </div>
                                        {/* Renderizar submenú solo si el grupo está expandido */}
                                        {expandedGroups[group.id] && (
                                            <ul style={{ paddingLeft: '20px' }}>
                                                {group.items.map((item) => (
                                                    <li key={item.id}>
                                                        <NavLink
                                                            to={item.path}
                                                            className={({ isActive }) =>
                                                                isActive ? 'nav-link active' : 'nav-link'
                                                            }
                                                            style={{ paddingLeft: '40px' }}
                                                            end
                                                        >
                                                            {getIconComponent(item.icon)}
                                                            <span>{item.label}</span>
                                                        </NavLink>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                ) : (
                                    // Item sin submenú (comportamiento actual)
                                    <NavLink
                                        to={group.path}
                                        className={({ isActive }) =>
                                            isActive ? 'nav-link active' : 'nav-link'
                                        }
                                        end
                                    >
                                        {getIconComponent(group.icon)}
                                        <span>{group.name}</span>
                                    </NavLink>
                                )}
                            </li>
                        ))
                    )}
                </ul>
            </nav>
        </aside>
    );
};

export default Sidebar;