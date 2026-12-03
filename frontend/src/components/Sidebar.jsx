import { useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { requiredPlan, useWorkspacePlan } from '../context/WorkspacePlanContext';
import { useSidebar } from '../context/SidebarContext';
import API from '../services/api';
import {
    LayoutDashboard, Users, ShieldCheck, Calendar, IndianRupee,
    UserCheck, Clock, Building2, History, ChevronRight,
    ChevronLeft, LogOut, Target, Package, Banknote,
    AlertTriangle, Receipt, CalendarCheck, Snowflake, LineChart, FileText, Home, Dumbbell, Image, Zap,
    Settings, Apple, Compass, LifeBuoy, BellRing
} from 'lucide-react';

const NAV_GROUPS = {
    superadmin: [
        {
            label: 'Global Overview',
            items: [
                { name: 'Dashboard', path: '/superadmin/dashboard', icon: LayoutDashboard },
            ]
        },
        {
            label: 'Management',
            items: [
                { name: 'Branches', path: '/branches', icon: Building2 },
                { name: 'Plans', path: '/plans', icon: Package },
                { name: 'Products & Coins', path: '/products', icon: Banknote },
                { name: 'Members Directory', path: '/members', icon: Users },

            ]
        },
        {
            label: 'System',
            items: [
                { name: 'Audit Logs', path: '/audit', icon: History },
                { name: 'Settings', path: '/settings', icon: Settings },
            ]
        }
    ],
    admin: [
        {
            label: 'Gym Management',
            items: [
                { name: 'Gym Dashboard', path: '/dashboard', icon: LayoutDashboard },

                { name: 'Members', path: '/members', icon: Users },
                { name: 'Leads', path: '/leads', icon: Target },
                { name: 'Reminders', path: '/reminders', icon: BellRing },
                { name: 'Plans', path: '/plans', icon: Package },
                { name: 'Products & Coins', path: '/products', icon: Banknote },
                { name: 'Classes', path: '/classes', icon: Dumbbell },

                { name: 'Assessments', path: '/body-assessments', icon: LineChart },
                { name: 'Staff', path: '/staff', icon: ShieldCheck },
                { name: 'Branches', path: '/branches', icon: Building2 },
            ]
        },
        {
            label: 'Gym Ops & Finance',
            items: [
                { name: 'Payments', path: '/payments', icon: IndianRupee },
                { name: 'Sales', path: '/sales', icon: LineChart },
                { name: 'Expenses', path: '/expenses', icon: IndianRupee },
                { name: 'Pending Dues', path: '/dues', icon: Clock },
                { name: 'Attendance', path: '/attendance', icon: UserCheck },
                { name: 'Trainer Attendance', path: '/trainer-attendance', icon: CalendarCheck },
                { name: 'Payroll', path: '/payroll', icon: Banknote },
            ]
        },
        {
            label: 'Gym System & Reports',
            items: [
                { name: 'Reports', path: '/reports', icon: FileText },
                { name: 'Freeze System', path: '/freeze', icon: Snowflake },
                { name: 'Analytics', path: '/analytics', icon: LineChart },
                { name: 'Workout Plans', path: '/workout-plans', icon: Dumbbell },
                { name: 'Diet Plans', path: '/diet-plans', icon: Apple },
                { name: 'Settings', path: '/settings', icon: Settings },
            ]
        }
    ],
    receptionist: [
        {
            label: 'Management',
            items: [
                { name: 'Members', path: '/members', icon: Users },
                { name: 'Leads', path: '/leads', icon: Target },
                { name: 'Reminders', path: '/reminders', icon: BellRing },
                { name: 'Attendance', path: '/attendance', icon: UserCheck },
            ]
        },
        {
            label: 'Finance',
            items: [
                { name: 'Payments', path: '/payments', icon: IndianRupee },
                { name: 'Sales', path: '/sales', icon: LineChart },
                { name: 'Dues', path: '/dues', icon: Clock },
            ]
        }
    ],
    trainer: [
        {
            label: 'Operations',
            items: [
                { name: 'Attendance', path: '/attendance', icon: UserCheck },
                { name: 'Classes', path: '/classes', icon: Dumbbell },

                { name: 'Assessments', path: '/body-assessments', icon: LineChart },
                { name: 'Workout Plans', path: '/workout-plans', icon: Dumbbell },
                { name: 'Diet Plans', path: '/diet-plans', icon: Apple },
                { name: 'Check In/Out', path: '/trainer-attendance', icon: Clock },
                { name: 'My Payroll', path: '/payroll', icon: Banknote },
            ]
        }
    ],
    member: [
        {
            label: 'My Portal',
            items: [
                { name: 'Dashboard', path: '/member-dashboard', icon: Home },
                { name: 'Shop', path: '/shopping', icon: Package },
                { name: 'Explore Gyms', path: '/explore-gyms', icon: Compass },
                { name: 'My InBody', path: '/body-assessments', icon: LineChart },
                { name: 'Classes', path: '/member-classes', icon: Calendar },
                { name: 'Workout Routine', path: '/workout-plans', icon: Dumbbell },
                { name: 'Diet Chart', path: '/diet-plans', icon: Apple },
                { name: 'Help & support', path: '/member-support', icon: LifeBuoy },
            ]
        }
    ],
    partner: [
        {
            label: 'Member Operations',
            items: [



                { name: 'Trainers & Staff', path: '/staff', icon: ShieldCheck },
            ]
        },
        {
            label: 'Brand & Discovery',
            items: [
                { name: 'Gym Social Profile', path: '/gym-social-profile', icon: Image },
                { name: 'Explore Network', path: '/explore-gyms', icon: Compass },
            ]
        },
        {
            label: 'Account & Config',
            items: [
                { name: 'Partner Settings', path: '/settings', icon: Settings },
            ]
        }
    ]
};

const Sidebar = () => {
    const { featureEnabled } = useWorkspacePlan();
    const { collapsed, toggle, mobileOpen, closeMobile } = useSidebar();
    const { user, logout, selectedGymId, changeSelectedGym, activeDivision, changeActiveDivision, selectedBranchId } = useContext(AuthContext);
    const location = useLocation();
    const navigate = useNavigate();

    const role = user?.role || 'member';

    const handleDivisionChange = async () => {
        changeActiveDivision('h4');
        try {
            const { data } = await API.get('/superadmin/h4-gym');
            if (data) {
                changeSelectedGym(data._id || data.id);
                changeSelectedBranch('');
            }
            navigate('/dashboard');
        } catch (err) {
            console.error('Failed to get or create Gym CRM workspace:', err);
            navigate('/dashboard');
        }
    };

    let groups = [];
    if (role === 'superadmin') {
        const hasSelectedGym = !!selectedGymId;
        {
            // Gym CRM workspace
            if (hasSelectedGym) {
                const suffix = '';

                const gymMgmtItems = [
                    { name: `Gym Dashboard${suffix}`, path: '/dashboard', icon: LayoutDashboard },
                    { name: `Members${suffix}`, path: '/members', icon: Users },
                    { name: `Leads${suffix}`, path: '/leads', icon: Target },
                    { name: 'Reminders', path: '/reminders', icon: BellRing },
                    { name: `Plans${suffix}`, path: '/plans', icon: Package },
                            { name: 'Products & Coins', path: '/products', icon: Banknote },
                    { name: `Classes${suffix}`, path: '/classes', icon: Dumbbell },
                    { name: `Assessments${suffix}`, path: '/body-assessments', icon: LineChart },
                    { name: `Staff${suffix}`, path: '/staff', icon: ShieldCheck },
                    { name: 'Branches', path: '/branches', icon: Building2 },
                ];

                groups = [
                    {
                        label: 'Gym Management',
                        items: gymMgmtItems
                    },
                    {
                        label: 'Gym Ops & Finance',
                        items: [
                            { name: `Payments${suffix}`, path: '/payments', icon: IndianRupee },
                            { name: `Sales${suffix}`, path: '/sales', icon: LineChart },
                            { name: `Expenses${suffix}`, path: '/expenses', icon: IndianRupee },
                            { name: `Pending Dues${suffix}`, path: '/dues', icon: Clock },
                            { name: `Attendance${suffix}`, path: '/attendance', icon: UserCheck },
                            { name: `Trainer Attendance${suffix}`, path: '/trainer-attendance', icon: CalendarCheck },
                            { name: `Payroll${suffix}`, path: '/payroll', icon: Banknote },
                        ]
                    },
                    {
                        label: 'Gym System & Reports',
                        items: [
                            { name: `Reports${suffix}`, path: '/reports', icon: FileText },
                            { name: `Freeze System${suffix}`, path: '/freeze', icon: Snowflake },
                            { name: `Analytics${suffix}`, path: '/analytics', icon: LineChart },
                            { name: `Workout Plans${suffix}`, path: '/workout-plans', icon: Dumbbell },
                            { name: `Diet Plans${suffix}`, path: '/diet-plans', icon: Apple },
                            { name: 'Audit Logs', path: '/audit', icon: History },
                            { name: `Settings${suffix}`, path: '/settings', icon: Settings },
                        ]
                    }
                ];
            } else {
                groups = [
                    {
                        label: 'Gym CRM Management',
                        items: [
                            { name: 'Open Gym CRM Dashboard', path: '/dashboard', icon: Building2 },
                        ]
                    }
                ];
            }
        }
    } else if (role === 'h4_admin') {
        const suffix = '';
        const gymMgmtItems = [
            { name: `Gym Dashboard${suffix}`, path: '/dashboard', icon: LayoutDashboard },

            { name: `Members${suffix}`, path: '/members', icon: Users },
            { name: `Leads${suffix}`, path: '/leads', icon: Target },
            { name: 'Reminders', path: '/reminders', icon: BellRing },
            { name: `Plans${suffix}`, path: '/plans', icon: Package },
            { name: 'Products & Coins', path: '/products', icon: Banknote },
            { name: `Classes${suffix}`, path: '/classes', icon: Dumbbell },
            { name: `Assessments${suffix}`, path: '/body-assessments', icon: LineChart },
            { name: `Staff${suffix}`, path: '/staff', icon: ShieldCheck },
            ...(!user?.branchId ? [{ name: 'Branches', path: '/branches', icon: Building2 }] : []),
        ];

        groups = [
            {
                label: 'Gym Management',
                items: gymMgmtItems
            },
            {
                label: 'Gym Ops & Finance',
                items: [
                    { name: `Payments${suffix}`, path: '/payments', icon: IndianRupee },
                    { name: `Sales${suffix}`, path: '/sales', icon: LineChart },
                    { name: `Expenses${suffix}`, path: '/expenses', icon: IndianRupee },
                    { name: `Pending Dues${suffix}`, path: '/dues', icon: Clock },
                    { name: `Attendance${suffix}`, path: '/attendance', icon: UserCheck },
                    { name: `Trainer Attendance${suffix}`, path: '/trainer-attendance', icon: CalendarCheck },
                    { name: `Payroll${suffix}`, path: '/payroll', icon: Banknote },
                ]
            },
            {
                label: 'Gym System & Reports',
                items: [
                    { name: `Reports${suffix}`, path: '/reports', icon: FileText },
                    { name: `Freeze System${suffix}`, path: '/freeze', icon: Snowflake },
                    { name: `Analytics${suffix}`, path: '/analytics', icon: LineChart },
                    { name: `Workout Plans${suffix}`, path: '/workout-plans', icon: Dumbbell },
                    { name: `Diet Plans${suffix}`, path: '/diet-plans', icon: Apple },
                    { name: 'Audit Logs', path: '/audit', icon: History },
                    { name: `Settings${suffix}`, path: '/settings', icon: Settings },
                ]
            }
        ];
    } else {
        groups = (NAV_GROUPS[role] || NAV_GROUPS.admin).map(group => ({ ...group }));
    }

    if (user?.branchId && Array.isArray(groups)) {
        groups = groups.map(group => ({
            ...group,
            items: group.items.filter(item => {
                if (item.path === '/branches') return false;
                if (import.meta.env.VITE_TENANT_MODE !== 'true' && role === 'h4_admin' && !['/dashboard', '/members', '/leads', '/plans', '/classes', '/body-assessments', '/payments', '/sales', '/expenses', '/dues', '/attendance', '/trainer-attendance', '/payroll', '/reports', '/freeze', '/analytics', '/workout-plans', '/diet-plans'].includes(item.path)) return false;
                return true;
            })
        }));
    }

    groups = groups.map(group => ({
        ...group,
        items: group.items.filter(item => {
            const access = requiredPlan(item.path);
            return !access || featureEnabled(access.feature);
        })
    })).filter(group => group.items.length);

    const isActive = (path) => location.pathname === path;

    return (
        <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
            <div className="sidebar-logo">
                                <div className="sidebar-logo-icon" style={{ background: '#000000', color: '#FEDF1E', boxShadow: '0 4px 14px rgba(0, 0, 0, 0.25)' }}>
                    <Dumbbell size={22} color="#FEDF1E" />
                </div>
                {!collapsed && (
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span className="sidebar-logo-text" style={{ fontSize: '1.25rem', fontWeight: '900', letterSpacing: '-0.02em', color: '#000000' }}>
                            GYM CRM
                        </span>
                        <span style={{ fontSize: '0.65rem', color: '#3D351A', textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: '900' }}>
                            MANAGEMENT PLATFORM
                        </span>
                    </div>
                )}
            </div>


            {role === 'superadmin' && (
                <div className="sidebar-division-switcher">
                    <div className="sidebar-division-switcher-inner">

                        <button
                            className={activeDivision === 'h4' ? 'is-active' : ''}
                            onClick={() => handleDivisionChange('h4')}
                            style={{
                                flex: 1,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '6px',
                                padding: '0.5rem 0.25rem',
                                fontSize: '0.72rem',
                                fontWeight: '700',
                                borderRadius: 'var(--radius-sm)',
                                textTransform: 'uppercase',
                                color: activeDivision === 'h4' ? '#FEDF1E' : '#000000',
                                background: activeDivision === 'h4' ? '#000000' : 'transparent',
                                transition: 'var(--transition)',
                            }}
                            title="Gym CRM Management"
                        >
                            <Building2 size={13} />
                            {!collapsed && <span>Gym CRM</span>}
                        </button>
                    </div>
                </div>
            )}

            <nav className="sidebar-nav">
                {groups.map((group, gIdx) => (
                    <div key={gIdx} className="sidebar-group">
                        {!collapsed && <div className="sidebar-group-label">{group.label}</div>}
                        {group.items.map((item, iIdx) => {
                            const IconComponent = (typeof item.icon === 'function' || (item.icon && item.icon.$$typeof)) ? item.icon : null;
                            return (
                                <Link
                                    key={iIdx}
                                    to={item.path}
                                    className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
                                    onClick={closeMobile}
                                >
                                    <div className="nav-icon">{IconComponent ? <IconComponent size={20} /> : null}</div>
                                    <span className="nav-label">{item.name}</span>
                                </Link>
                            );
                        })}
                    </div>
                ))}
            </nav>

            <button className="sidebar-collapse-btn hide-mobile" onClick={toggle}>
                {collapsed ? <ChevronRight size={18} /> : (
                    <>
                        <ChevronLeft size={18} />
                        <span>Collapse Menu</span>
                    </>
                )}
            </button>

            <div className="sidebar-footer">
                <div className="sidebar-user" onClick={logout} title="Click to Sign Out">
                    <div className="user-avatar">
                        {user?.profileImageUrl ? (
                            <img src={user.profileImageUrl} alt="" style={{ width: '100%', height: '100%', borderRadius: 'inherit', objectFit: 'cover' }} />
                        ) : (user?.name?.charAt(0) || 'U')}
                    </div>
                    {!collapsed && (
                        <>
                            <div className="user-info" style={{ overflow: 'hidden' }}>
                                <div className="user-name" style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                                    {user?.name || 'User'}
                                </div>
                                <div className="user-logout">Logout</div>
                            </div>
                            <LogOut className="user-signout" size={16} />
                        </>
                    )}
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
