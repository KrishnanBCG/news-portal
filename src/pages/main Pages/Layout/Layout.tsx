import React, { useEffect, useRef, useState } from 'react';
import {
    LayoutDashboard,
    FileText,
    Users,

    LogOut,
    PlusCircle,
    Edit,
    Trash2,
    ChevronUp,
    Newspaper,
    BookOpen,
    Grid,

    Menu,
    X
} from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';


// Type
interface Categories {
    id?: number;
    name?: string;
    status?: string;
    createdDate?: Date;
    createdBy?: any;
    updatedBy?: any;
    updatedDate?: Date;
}
interface Articles {
    title: string;
    categoryId: number | string;
    author: string;
    imgLink: string;
    imgFrom: string;
    summary: string;
    content: string;
    statusId: number | string;
    isBreakingNews: boolean | string;  // ✅ add string
    createdBy: number;
}

const initialArticle: Articles = {
    title: '',
    categoryId: '',
    author: '',
    imgLink: '',
    summary: '',
    imgFrom: '',
    content: '',
    statusId: '',
    isBreakingNews: '',   // ✅ now valid — matches boolean | string
    createdBy: 0
};
// Sample Data




// const recentArticles: Article[] = [
//     {
//         id: 1,
//         title: 'Historic Climate Agreement Signed by 195 Nations...',
//         category: 'World Affairs',
//         author: 'Sarah Mitchell',
//         date: 'Mar 2, 2026',
//         status: 'Published'
//     },
//     {
//         id: 2,
//         title: 'AI Chips Hit New Performance Milestone in Ind...',
//         category: 'Technology',
//         author: 'James Park',
//         date: 'Mar 2, 2026',
//         status: 'Published'
//     },
//     {
//         id: 3,
//         title: 'Central Bank Signals Rate Cuts Possible in Q2...',
//         category: 'Economy',
//         author: 'Ana Ferreira',
//         date: 'Mar 1, 2026',
//         status: 'Draft'
//     },
//     {
//         id: 4,
//         title: 'New Vaccine Trials Show 94% Efficacy Against...',
//         category: 'Health',
//         author: 'Dr. Lin Wei',
//         date: 'Mar 1, 2026',
//         status: 'Published'
//     }
// ];


// Stat Card Component
const StatCard: React.FC<{
    label: string;
    value: string | number;
    change?: string;
    subtext?: string;
    icon?: React.ReactNode;
}> = ({ label, value, change, subtext, icon }) => (
    <div className="bg-white rounded-lg p-4 sm:p-6 shadow-sm border border-gray-100">
        <div className="flex items-start justify-between">
            <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm text-gray-500 mb-1 truncate">{label}</p>
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-semibold text-gray-800">{value}</h3>
                {change && (
                    <div className="flex items-center gap-1 mt-1 sm:mt-2">
                        <ChevronUp className="w-3 h-3 sm:w-4 sm:h-4 text-green-500" />
                        <span className="text-xs font-medium text-green-500 truncate">{change}</span>
                    </div>
                )}
                {subtext && <p className="text-xs text-gray-400 mt-1 sm:mt-2 truncate">{subtext}</p>}
            </div>
            <div className="text-gray-400 ml-2 flex-shrink-0">
                {icon}
            </div>
        </div>
    </div>
);

// Status Badge Component
const StatusBadge: React.FC<{ status: 'Published' | 'Draft' }> = ({ status }) => {
    const styles = {
        Published: 'bg-green-100 text-green-700',
        Draft: 'bg-yellow-100 text-yellow-700'
    };
    return (
        <span className={`px-2 sm:px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${styles[status]}`}>
            {status}
        </span>
    );
};

const ActiveStatusBadge: React.FC<{ status?: string }> = ({ status }) => {
    const styles: Record<string, string> = {
        '1': 'bg-green-100 text-green-700',
        '0': 'bg-yellow-100 text-yellow-700'
    };

    const labels: Record<string, string> = {
        '1': 'Active',
        '0': 'Inactive'
    };

    return (
        <span className={`px-2 sm:px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${styles[status ?? ''] ?? ''}`}>
            {labels[status ?? ''] ?? 'Unknown'}
        </span>
    );
};

// const ActiveBadge: React.FC<{ status: boolean }> = ({ status }) => {
//     const styles = status
//         ? 'bg-green-100 text-green-700'
//         : 'bg-yellow-100 text-yellow-700';
//     return (
//         <span className={`px-2 sm:px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${styles}`}>
//             {status ? 'Active' : 'Inactive'}
//         </span>
//     );
// };

// Mobile Menu Button Component
const MenuButton: React.FC<{ isOpen: boolean; onClick: () => void }> = ({ isOpen, onClick }) => (
    <button
        onClick={onClick}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-indigo-600 text-white rounded-lg shadow-lg"
    >
        {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
    </button>
);
const url = import.meta.env.VITE_API_URL;
function Layout() {
    const [categoriesList, setCategoriesList] = useState<Categories[]>([]);
    const [articlesList, setArticlesList] = useState<Articles[]>([]);
    const [categoriesCount, setCategoriesCount] = useState<number>(0);
    const [articlesCount, setArticlesCount] = useState<number>(0);
    const [draftsCount, setDraftsCount] = useState<number>(0);

    const [activeNav, setActiveNav] = useState('Dashboard');
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isImgOrLink, setisImgOrLink] = useState('');
    const [userId, setuserId] = useState({});
    const [preview, setPreview] = useState<any>();
    const [editArticleId, setEditArticleId] = useState<any>();
    const [categoriesLoaded, setCategoriesLoaded] = useState(false)
    const [coverImgUrl, setCoverImgUrl] = useState<string | null>(null);

    const navItems = [
        { name: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
        { name: 'Add News', icon: <PlusCircle className="w-5 h-5" /> },
        { name: 'All Articles', icon: <FileText className="w-5 h-5" /> },
        { name: 'Categories', icon: <Grid className="w-5 h-5" /> },
        { name: 'Users', icon: <Users className="w-5 h-5" /> }
    ];


    const selectionTypeChange = (event: any) => {
        setisImgOrLink(event?.target.value)
    }
    const viewCoverImg = (event: any) => {
        const file = event?.target?.files[0]

        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result);
            };
            reader.readAsDataURL(file);
        } else {
            setPreview(null);
        }

        const formData = new FormData();
        formData.append('file', file);

        axios.post(`${url}/File/upload`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        })
            .then(res => {
                setCoverImgUrl(res.data.url);
            })
            .catch(() => {

                setPreview(null);                    // revert preview if upload fails
                if (fileInputRef.current) fileInputRef.current.value = '';
            });
    }
    const fileInputRef = useRef<HTMLInputElement>(null);

    const removeCoverImg = () => {
        setPreview(null);          // or setPreview('')
        if (fileInputRef.current) {
            fileInputRef.current.value = '';   // resets the file input
        }

        if (coverImgUrl) {
            axios.delete(`${url}/File/delete?url=${encodeURIComponent(coverImgUrl)}`)
                .then(res => {res
                    setCoverImgUrl(null); // Clear the cover image URL after deletion
                })
                .catch(() => {
                    toast.error("Failed to delete the image. Please try again.");
                });
        }
    };

    const [categoriesPayLoad, setCategoriesPayLoad] = useState<Categories>();
    const [articlesPayLoad, setArticlesPayLoad] = useState<Articles>({} as Articles);

    const handleCategoriesChange = (e: any) => {
        setCategoriesPayLoad({
            ...categoriesPayLoad,
            [e.target.name]: e.target.value
        })
    }

    const handlearticlesChange = (e: any) => {
        let value: any = e.target.value;

        if (e.target.name === 'categoryId' || e.target.name === 'statusId') {
            value = parseInt(value, 10);
        }

        if (e.target.name === 'isBreakingNews') {
            value = value === 'true';
        }

        setArticlesPayLoad(prev => ({
            ...prev,
            [e.target.name]: value
        }));
    };

    const loadCategoriesData = () => {
        axios.get(`${url}/categories`).then(res => {
            if (res?.data?.data?.length > 0) {
                setCategoriesCount(res.data.data.length);
                setCategoriesList(res.data.data.map((item: any) => ({
                    ...item,
                    status: item.status ? '1' : '0',
                    createdDate: item.createdDate ? new Date(item.createdDate) : null,
                    updatedDate: item.updatedDate ? new Date(item.updatedDate) : null,

                })))
                setCategoriesLoaded(true);
            }
        }).catch(() => { })
    }

    const loadArticlesData = () => {
        axios.get(`${url}/articles/GetAll`)
            .then(res => {
                const data = res?.data?.data ?? [];   // ✅ always an array

                setArticlesList(data);
                setArticlesCount(data.length);

                // ✅ fix: API returns statusName string, not nested object
                setDraftsCount(
                    data.filter((item: any) => item.status.name === 'Draft').length
                );
            })
            .catch(() => { });
    };

    const isEdit = (item: any) => {
        setCategoriesPayLoad({
            id: item.id,
            name: item.name,
            status: item.status ? '1' : '0',
            ...item
        });
        setActiveNav('Edit Categories');
    }
    const editCategories = (data: any) => {
        data?.preventDefault();
        console.log(categoriesPayLoad)

        const payLoad = {
            "id": categoriesPayLoad?.id,
            "name": categoriesPayLoad?.name,
            "status": categoriesPayLoad?.status === '1' ? true : false,
            "createdDate": categoriesPayLoad?.createdDate,
            "updatedDate": new Date(),
            "createdBy": categoriesPayLoad?.createdBy,
            "updatedBy": userId
        }
        axios.put(`${url}/categories/${categoriesPayLoad?.id}`, payLoad).then(res => {

            if (res.data.message === "Updated Successfully") {
                toast.success("Categories Updated Successfully!");
                setCategoriesPayLoad({
                    name: '',
                    status: ''
                })
                setActiveNav('Categories')
                setCategoriesLoaded(false);
            } else {
                toast.info(res.data.message);
            }

        }).catch(() => { })
    }


    const saveNews = (e: any) => {
        e?.preventDefault();
        const payload = {
            "title": articlesPayLoad?.title,
            "categoryId": articlesPayLoad?.categoryId,
            "author": articlesPayLoad?.author,
            "imgFrom": isImgOrLink,
            "imgLink": isImgOrLink === 'Image' ? coverImgUrl : articlesPayLoad?.imgLink,
            "summary": articlesPayLoad?.summary,
            "content": articlesPayLoad?.content,
            "statusId": articlesPayLoad?.statusId,
            "isBreakingNews": articlesPayLoad?.isBreakingNews,
            "createdBy": userId
        }
        axios.post(`${url}/articles/Create`, payload).then(res => {
            setArticlesPayLoad(initialArticle);
            setPreview(null);
            setisImgOrLink('');res
            setCoverImgUrl(null);
            if (fileInputRef.current) fileInputRef.current.value = '';

            loadArticlesData();
            setActiveNav('Dashboard');
            toast.success('Article created successfully!');
            // setActiveNav('Dashboard')
            // setArticlesPayLoad(initialArticle);
            // setPreview(null);
            // if (fileInputRef.current) {
            //     fileInputRef.current.value = '';
            // }
            // loadArticlesData();
            // setPreview(null);
        }).catch(() => { })

    }

    const updateNews = (e: any) => {

        e?.preventDefault();
        const payload = {
            "title": articlesPayLoad?.title,
            "categoryId": articlesPayLoad?.categoryId,
            "author": articlesPayLoad?.author,
            "imgFrom": isImgOrLink,
            "imgLink": isImgOrLink === 'Image' ? coverImgUrl : articlesPayLoad?.imgLink,
            "summary": articlesPayLoad?.summary,
            "content": articlesPayLoad?.content,
            "statusId": articlesPayLoad?.statusId,
            "isBreakingNews": articlesPayLoad?.isBreakingNews,
            "updatedBy": userId
        }
        axios.put(`${url}/articles/Update/${editArticleId}`, payload).then(res => {
            setArticlesPayLoad(initialArticle);
            setPreview(null);res
            setisImgOrLink('');
            setCoverImgUrl(null);
            if (fileInputRef.current) fileInputRef.current.value = '';

            loadArticlesData();
            setActiveNav('Dashboard');
            toast.success('Article updated successfully!');
            // setActiveNav('Dashboard')
            // setArticlesPayLoad(initialArticle);
            // setPreview(null);
            // if (fileInputRef.current) {
            //     fileInputRef.current.value = '';
            // }
            // loadArticlesData();
            // setPreview(null);
        }).catch(() => { })


    }
    const saveCategories = (e: any) => {
        e?.preventDefault();
        console.log(categoriesPayLoad)

        const payLoad = {
            "id": 0,
            "name": categoriesPayLoad?.name,
            "status": categoriesPayLoad?.status === '1' ? true : false,
            "createdDate": new Date(),
            "updatedDate": null,
            "createdBy": userId,
            "updatedBy": null
        }
        axios.post(`${url}/categories`, payLoad).then(res => {

            if (res.data.message === "Created Successfully") {
                toast.success("Categories Created Successfully!");
                setCategoriesPayLoad({
                    name: '',
                    status: ''
                })
                setActiveNav('Categories')
                setCategoriesLoaded(false);
            } else {
                toast.info(res.data.message);
            }

        }).catch(() => { })
    }

    const deleteCategories = (id: any) => {
        axios.delete(`${url}/categories/${id}`).then(res => {
            if (res.data.message === "Deleted Successfully") {
                toast.success("Categories Deleted Successfully!");
                setCategoriesLoaded(false);
            }

        }).catch(() => { })
    }
    const deleteArticle = (data: any) => {
        axios.delete(`${url}/articles/Delete/${data.id}`).then(res => {
            if (res.data.message === "Article deleted successfully") {
                toast.success("Article Deleted Successfully!");
                loadArticlesData();
                loadArticleToday();

                if (data?.imgLink) {
                    axios.delete(`${url}/File/delete?url=${encodeURIComponent(data.imgLink)}`)
                        .then(res => {
                            res
                            setCoverImgUrl(null); // Clear the cover image URL after deletion
                        })
                        .catch(() => {
                            toast.error("Failed to delete the image. Please try again.");
                        });
                }


            }

        }).catch(() => {})
    }

    const [articleStatusList, setarticleStatusList] = useState<any>([]);
    const [articleTodayList, setarticleTodayList] = useState<any>([]);
    const loadArticleStatus = () => {
        if (articleStatusList.length === 0) {
            axios.get(`${url}/articleStatus`).then(res => {
                if (res?.data?.data?.length > 0) {
                    setarticleStatusList(res.data.data);
                }
            }).catch(()=>{})
        }

    }
    const loadArticleToday = () => {

        axios.get(`${url}/articles/GetToday`).then(res => {
            if (res?.data?.data?.length > 0) {
                setarticleTodayList(res.data.data);
            }
        }).catch(()=>{})


    }
    const isEditArticle = (data: any) => {
        axios.get(`${url}/articles/GetById/${data.id}`)
            .then(res => {
                const d = res.data.data;
                loadArticleStatus();
                // populate form fields
                setArticlesPayLoad({
                    title: d.title,
                    categoryId: d.categoryId,
                    author: d.author,
                    imgLink: d.imgLink,
                    imgFrom: d.imgFrom,
                    summary: d.summary,
                    content: d.content,
                    statusId: d.statusId,
                    isBreakingNews: d.isBreakingNews,
                    createdBy: d.createdBy
                });

                // set image type dropdown
                setisImgOrLink(d.imgFrom);

                // if it was an uploaded image, show preview and store URL
                if (d.imgFrom === 'Image') {
                    setPreview(d.imgLink);
                    setCoverImgUrl(d.imgLink);
                } else {
                    setPreview(null);
                    setCoverImgUrl(null);
                }

                setEditArticleId(d.id);
                setActiveNav('Edit News');
            })
            .catch(() => {
                toast.error('Failed to load article.');
            });
    };

    useEffect(() => {
        if ((activeNav === 'Categories' || activeNav === 'Dashboard') && !categoriesLoaded) {
            loadCategoriesData();
        }

        if (activeNav === 'Add News') {
            loadArticleStatus();
            setArticlesPayLoad(initialArticle);
            setPreview(null);
            setisImgOrLink('');        // ✅ safe here — activeNav is the only dep
            setCoverImgUrl(null);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }

        if (activeNav === 'Dashboard') {
            loadArticlesData();
            loadArticleToday();
            setArticlesPayLoad(initialArticle);
            setPreview(null);
            setCoverImgUrl(null);
            setisImgOrLink('');
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
        if (activeNav === 'All Articles') {
            loadArticlesData();
            setArticlesPayLoad(initialArticle);
            setPreview(null);
            setCoverImgUrl(null);
            setisImgOrLink('');
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
        const userId = JSON.parse(localStorage.getItem('userDetails') || '{}')?.id || '';
        setuserId(userId)
    }, [activeNav, categoriesLoaded]);  // ✅ isImgOrLink removed from here


    // Effect 2 — runs only when isImgOrLink changes (for file delete logic)
    useEffect(() => {
        if (isImgOrLink !== 'Image' && coverImgUrl) {
            axios.delete(`${url}/File/delete?url=${encodeURIComponent(coverImgUrl)}`)
                .then(() => setCoverImgUrl(null))
                .catch(() => toast.error('Failed to delete the image.'));
        }
    }, [isImgOrLink]);
    const navigate = useNavigate();
    return (

        <div className="min-h-screen bg-gray-50 flex">
            {/* Mobile Menu Button */}
            <MenuButton isOpen={isMobileMenuOpen} onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} />

            {/* Overlay for mobile */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`
                fixed lg:static inset-y-0 left-0 z-40
                transform transition-transform duration-300 ease-in-out
                ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
                w-64 bg-white border-r border-gray-200 flex flex-col h-screen
            `}>
                {/* Logo/Brand */}
                <div className="p-4 sm:p-6 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                        <Newspaper className="w-6 h-6 sm:w-8 sm:h-8 text-indigo-600" />
                        <div>
                            <span className="text-lg sm:text-xl font-semibold text-gray-800">ThePress</span>
                            <p className="text-xs text-gray-400">Admin Dashboard</p>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-3 sm:p-4 overflow-y-auto">
                    {navItems.map((item) => (
                        <button
                            key={item.name}
                            onClick={() => {
                                setActiveNav(item.name);
                                setIsMobileMenuOpen(false);
                            }}
                            className={`w-full flex items-center gap-3 px-3 sm:px-4 py-2.5 sm:py-3 text-sm rounded-lg transition-colors ${activeNav === item.name
                                ? 'bg-indigo-50 text-indigo-600'
                                : 'text-gray-600 hover:bg-gray-50'
                                }`}
                        >
                            {item.icon}
                            <span>{item.name}</span>
                        </button>
                    ))}
                </nav>

                {/* Logout */}
                <div className="p-3 sm:p-4 border-t border-gray-100">
                    <button className="w-full flex items-center gap-3 px-3 sm:px-4 py-2.5 sm:py-3 text-sm text-gray-600 hover:bg-gray-50 rounded-lg" onClick={() => {
                        localStorage.clear();   // ✅ clear user session
                        navigate("/");
                    }}>
                        <LogOut className="w-5 h-5" />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 min-w-0 overflow-y-auto h-screen">
                {activeNav == 'Dashboard' && (
                    <div className="p-4 sm:p-6 lg:p-8">
                        {/* Header */}
                        <header className="mb-6 sm:mb-8">
                            <h1 className="text-xl sm:text-2xl font-semibold text-gray-800">Dashboard</h1>
                            <p className="text-xs sm:text-sm text-gray-400 mt-1">Welcome back, Admin</p>
                        </header>

                        {/* Stats Grid - Make responsive */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-6 sm:mb-8">
                            <StatCard
                                label="TOTAL ARTICLES"
                                value={articlesCount}
                                change="12 this week"
                                icon={<BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />}
                            />
                            <StatCard
                                label="DRAFTS PENDING"
                                value={draftsCount}
                                subtext="Needs review"
                                icon={<FileText className="w-4 h-4 sm:w-5 sm:h-5" />}
                            />
                            <StatCard
                                label="CATEGORIES"
                                value={categoriesCount}
                                subtext="No change"
                                icon={<Grid className="w-4 h-4 sm:w-5 sm:h-5" />}
                            />
                        </div>

                        {/* Recent Articles Section - Add mobile card view */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-100">
                            <div className="p-4 sm:p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <h2 className="text-base sm:text-lg font-semibold text-gray-800">Recent Articles</h2>
                                <button
                                    onClick={() => setActiveNav('Add News')}
                                    className="flex items-center justify-center gap-2 px-3 sm:px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors whitespace-nowrap"
                                >
                                    <PlusCircle className="w-4 h-4" />
                                    <span>Add New Article</span>
                                </button>
                            </div>

                            {/* Mobile Card View - Show on mobile, hide on desktop */}
                            <div className="block lg:hidden">
                                {articleTodayList.length > 0 && articleTodayList.map((article: any) => (
                                    <div key={article.id} className="p-4 border-b border-gray-100 last:border-b-0">
                                        <div className="flex items-start justify-between mb-2">
                                            <h3 className="text-sm font-medium text-gray-800 flex-1 pr-2">{article.title}</h3>
                                            <StatusBadge status={article?.status?.name} />
                                        </div>
                                        <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 mb-3">
                                            <div><span className="text-gray-400">Category:</span> {article?.category?.name}</div>
                                            <div><span className="text-gray-400">Author:</span> {article?.author}</div>
                                            <div><span className="text-gray-400">Date:</span> {article?.updatedDate ? new Date(article?.updatedDate).toLocaleDateString() || '-' : new Date(article?.createdDate).toLocaleDateString() || '-'}</div>
                                        </div>
                                        <div className="flex items-center gap-3 pt-2 border-t border-gray-50">
                                            <button className="flex items-center gap-1 text-indigo-600 hover:text-indigo-800 text-xs" onClick={() => isEditArticle(article)}>
                                                <Edit className="w-3 h-3" /> Edit
                                            </button>
                                            <button className="flex items-center gap-1 text-red-500 hover:text-red-700 text-xs" onClick={() => deleteArticle(article)}>
                                                <Trash2 className="w-3 h-3" /> Delete
                                            </button>
                                        </div>
                                    </div>
                                ))}

                                {articleTodayList.length === 0 && (
                                    <div className="px-6 py-4 text-center text-sm text-gray-500">
                                        No Articles found.
                                    </div>

                                )
                                }


                            </div>

                            {/* Desktop Table - Hide on mobile */}
                            <div className="hidden lg:block overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-100">
                                            <th className="px-6 py-4">TITLE</th>
                                            <th className="px-6 py-4">CATEGORY</th>
                                            <th className="px-6 py-4">AUTHOR</th>
                                            <th className="px-6 py-4">DATE</th>
                                            <th className="px-6 py-4">STATUS</th>
                                            <th className="px-6 py-4">ACTIONS</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {articleTodayList.length > 0 && articleTodayList.map((article: any) => (
                                            <tr key={article.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4 text-sm font-medium text-gray-800">
                                                    {article.title}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-600">{article?.category?.name}</td>
                                                <td className="px-6 py-4 text-sm text-gray-600">{article?.author}</td>
                                                <td className="px-6 py-4 text-sm text-gray-600">{article?.updatedDate ? new Date(article?.updatedDate).toLocaleDateString() || '-' : new Date(article?.createdDate).toLocaleDateString() || '-'}</td>
                                                <td className="px-6 py-4">
                                                    <StatusBadge status={article?.status?.name} />
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <button className="text-indigo-600 hover:text-indigo-800 transition-colors" onClick={() => isEditArticle(article)}>
                                                            <Edit className="w-4 h-4" />
                                                        </button>
                                                        <button className="text-red-500 hover:text-red-700 transition-colors" onClick={() => deleteArticle(article)}>
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}

                                        {articleTodayList.length === 0 && (
                                            <tr>
                                                <td colSpan={6} className="px-6 py-4 text-center text-sm text-gray-500">
                                                    No Articles found Today.
                                                </td>
                                            </tr>
                                        )
                                        }

                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {(activeNav == 'Add News' || activeNav == 'Edit News') && (
                    <div className="p-4 sm:p-6 lg:p-8">
                        {/* Header */}
                        <header className="mb-6 sm:mb-8">
                            <h1 className="text-xl sm:text-2xl font-semibold text-gray-800"> {activeNav === 'Edit News' ? 'Edit Article' : 'Add New Article'}</h1>
                        </header>

                        {/* Article Form */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-100">
                            <div className="p-4 sm:p-6 border-b border-gray-100">
                                <h2 className="text-base sm:text-lg font-semibold text-gray-800">Article Details</h2>
                            </div>
                            <form onSubmit={activeNav === 'Edit News' ? updateNews : saveNews} >
                                <div className="p-4 sm:p-6">
                                    <div className="mb-6">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            ARTICLE TITLE <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            name='title'
                                            placeholder="Enter a compelling headline..."
                                            value={articlesPayLoad.title}
                                            onChange={handlearticlesChange}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors placeholder:text-gray-400"
                                        />
                                    </div>

                                    <div className="mb-6">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            CATEGORY <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors bg-white appearance-none cursor-pointer pr-10"
                                                name='categoryId'
                                                value={articlesPayLoad?.categoryId} onChange={handlearticlesChange}>
                                                <option value="" disabled selected>Select a category</option>
                                                {categoriesList.filter(x=>x.status === "1").map((status: any) => (
                                                    <option key={status.id} value={status.id} >
                                                        {status.name}
                                                    </option>
                                                ))}
                                            </select>
                                            <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none">
                                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                                </svg>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mb-6">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Author <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            name='author'
                                            placeholder="Enter a Author Name..."
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors placeholder:text-gray-400"
                                            value={articlesPayLoad?.author} onChange={handlearticlesChange}
                                        />
                                    </div>

                                    <div className="mb-6">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Excerpt / Summary <span className="text-red-500">*</span>
                                        </label>
                                        <textarea
                                            name='summary'
                                            placeholder="Short summary shown on homepage (2-3 sentences)..."
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors placeholder:text-gray-400"
                                            value={articlesPayLoad?.summary} onChange={handlearticlesChange}
                                        />
                                    </div>
                                    <div className="mb-6">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Full Content <span className="text-red-500">*</span>
                                        </label>
                                        <textarea
                                            name='content'
                                            placeholder="write the full article body here..."
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors placeholder:text-gray-400"
                                            value={articlesPayLoad?.content} onChange={handlearticlesChange}
                                        />
                                    </div>
                                    <div className="mb-6">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Image load Type<span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <select
                                                name='imgOrLink'
                                                value={isImgOrLink}
                                                onChange={selectionTypeChange}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors bg-white appearance-none cursor-pointer pr-10"
                                            >
                                                <option value="" disabled selected>Select a Type</option>
                                                <option value="Link">Link</option>
                                                <option value="Image">Image</option>
                                            </select>
                                            <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none">
                                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                                </svg>
                                            </div>
                                        </div>
                                    </div>

                                    {
                                        isImgOrLink === 'Link' &&
                                        <div className="mb-6">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Cover Image URL <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                name='imgLink'
                                                value={articlesPayLoad?.imgLink} onChange={handlearticlesChange}
                                                placeholder="https://"
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors placeholder:text-gray-400"
                                            />
                                        </div>
                                    }



                                    {isImgOrLink === 'Image' && (
                                        <>
                                            {preview && (
                                                <div className="mb-4 relative">
                                                    <img
                                                        src={preview}
                                                        alt="Preview"
                                                        className="w-full max-h-64 object-contain rounded-lg border-2 border-indigo-500"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={removeCoverImg}
                                                        className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-7 h-7 flex items-center justify-center text-sm transition-colors"
                                                        aria-label="Remove image"
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            )}

                                            <div className="mb-6">
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Cover Image <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    ref={fileInputRef}
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={viewCoverImg}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                                                />
                                            </div>
                                        </>
                                    )}


                                    <div className="mb-6">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Status <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors bg-white appearance-none cursor-pointer pr-10"
                                                name='statusId'
                                                value={articlesPayLoad?.statusId} onChange={handlearticlesChange}>
                                                <option value="" disabled selected>Select a Status</option>
                                                {
                                                    articleStatusList.map((status: any) => (
                                                        <option key={status.id} value={status.id}>
                                                            {status.name}
                                                        </option>
                                                    ))
                                                }
                                            </select>
                                            <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none">
                                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                                </svg>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mb-6">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Breaking news <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors bg-white appearance-none cursor-pointer pr-10"
                                                name='isBreakingNews'
                                                value={articlesPayLoad?.isBreakingNews?.toString() ?? ""} onChange={handlearticlesChange}>
                                                <option value="" disabled selected>Select a Breaking Status</option>
                                                <option value="true">Yes</option>
                                                <option value="false">No</option>
                                            </select>
                                            <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none">
                                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                                </svg>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col sm:flex-row gap-3 justify-end">
                                        <button
                                            onClick={() => setActiveNav('Dashboard')}
                                            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors order-2 sm:order-1"
                                        >
                                            Cancel
                                        </button>
                                        <button className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors order-1 sm:order-2">
                                            Publish Article
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {activeNav == 'All Articles' && (
                    <div className="p-4 sm:p-6 lg:p-8">
                        <header className="mb-6 sm:mb-8">
                            <h1 className="text-xl sm:text-2xl font-semibold text-gray-800">All Articles</h1>
                        </header>
                        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-8">
                            <div className="bg-white rounded-lg shadow-sm border border-gray-100">


                                {/* Mobile Card View - Show on mobile, hide on desktop */}
                                <div className="block lg:hidden">
                                    {articlesList.length > 0 && articlesList.map((article: any) => (
                                        <div key={article?.id} className="p-4 border-b border-gray-100 last:border-b-0">
                                            <div className="flex items-start justify-between mb-2">
                                                <h3 className="text-sm font-medium text-gray-800 flex-1 pr-2">{article?.title}</h3>
                                                <StatusBadge status={article?.status?.name} />
                                            </div>
                                            <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 mb-3">
                                                <div><span className="text-gray-400">Category:</span> {article?.category?.name}</div>
                                                <div><span className="text-gray-400">Author:</span> {article?.author}</div>
                                                <div><span className="text-gray-400">Date:</span> {article?.updatedDate ? new Date(article?.updatedDate).toLocaleDateString() || '-' : new Date(article?.createdDate).toLocaleDateString() || '-'}</div>
                                            </div>
                                            <div className="flex items-center gap-3 pt-2 border-t border-gray-50">
                                                <button className="flex items-center gap-1 text-indigo-600 hover:text-indigo-800 text-xs" onClick={() => isEditArticle(article)}>
                                                    <Edit className="w-3 h-3" /> Edit
                                                </button>
                                                <button className="flex items-center gap-1 text-red-500 hover:text-red-700 text-xs" onClick={() => deleteArticle(article)}>
                                                    <Trash2 className="w-3 h-3" /> Delete
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                    {articlesList.length === 0 && (
                                        <div className="px-6 py-4 text-center text-sm text-gray-500">
                                            No Articles found.
                                        </div>

                                    )
                                    }

                                </div>

                                {/* Desktop Table - Hide on mobile */}
                                <div className="hidden lg:block overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-100">
                                                <th className="px-6 py-4">TITLE</th>
                                                <th className="px-6 py-4">CATEGORY</th>
                                                <th className="px-6 py-4">AUTHOR</th>
                                                <th className="px-6 py-4">DATE</th>
                                                <th className="px-6 py-4">STATUS</th>
                                                <th className="px-6 py-4">ACTIONS</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {articlesList.length > 0 && articlesList.map((article: any) => (
                                                <tr key={article.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                                                    <td className="px-6 py-4 text-sm font-medium text-gray-800">
                                                        {article.title}
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-gray-600">{article?.category?.name}</td>
                                                    <td className="px-6 py-4 text-sm text-gray-600">{article?.author}</td>
                                                    <td className="px-6 py-4 text-sm text-gray-600">{article?.updatedDate ? new Date(article?.updatedDate).toLocaleDateString() || '-' : new Date(article?.createdDate).toLocaleDateString() || '-'}</td>
                                                    <td className="px-6 py-4">
                                                        <StatusBadge status={article?.status?.name} />
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <button className="text-indigo-600 hover:text-indigo-800 transition-colors" onClick={() => isEditArticle(article)}>
                                                                <Edit className="w-4 h-4" />
                                                            </button>
                                                            <button className="text-red-500 hover:text-red-700 transition-colors" onClick={() => deleteArticle(article)}>
                                                                <Trash2 className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                            {articlesList.length === 0 && (
                                                <tr>
                                                    <td colSpan={6} className="px-6 py-4 text-center text-sm text-gray-500">
                                                        No Articles found.
                                                    </td>
                                                </tr>
                                            )

                                            }


                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeNav == 'Categories' && (
                    <div className="p-4 sm:p-6 lg:p-8">
                        <header className="mb-6 sm:mb-8">
                            <h1 className="text-xl sm:text-2xl font-semibold text-gray-800">Categories</h1>
                        </header>
                        {/* <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-8">
                            <p className="text-gray-500 text-center">Categories page content goes here</p>
                        </div> */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-100">
                            <div className="p-4 sm:p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <h2 className="text-base sm:text-lg font-semibold text-gray-800">Categories</h2>
                                <button
                                    onClick={() => setActiveNav('Add Categories')}
                                    className="flex items-center justify-center gap-2 px-3 sm:px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors whitespace-nowrap"
                                >
                                    <PlusCircle className="w-4 h-4" />
                                    <span>Add New Categories</span>
                                </button>
                            </div>

                            {/* Mobile Card View - Show on mobile, hide on desktop */}
                            <div className="block lg:hidden">
                                {categoriesList.length > 0 && categoriesList.map((article) => (
                                    <div key={article.id} className="p-4 border-b border-gray-100 last:border-b-0">
                                        <div className="flex items-start justify-between mb-2">
                                            <h3 className="text-sm font-medium text-gray-800 flex-1 pr-2">{article.name}</h3>
                                            <ActiveStatusBadge status={article.status} />
                                        </div>
                                        <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 mb-3">
                                            <div><span className="text-gray-400">Created Date:</span> {article?.createdDate?.toLocaleDateString() || '-'}</div>
                                            {/* <div><span className="text-gray-400">Created By:</span> {article?.createdBy}</div> */}
                                            {/* <div><span className="text-gray-400">Updated By:</span> {article?.updatedBy}</div> */}
                                            <div><span className="text-gray-400">Updated Date:</span> {article.updatedDate?.toLocaleDateString() || '-'}</div>
                                        </div>
                                        <div className="flex items-center gap-3 pt-2 border-t border-gray-50">
                                            <button className="flex items-center gap-1 text-indigo-600 hover:text-indigo-800 text-xs" onClick={() => isEdit(article)} style={{ pointerEvents: 'auto' }}>
                                                <Edit className="w-3 h-3" /> Edit
                                            </button>
                                            <button className="flex items-center gap-1 text-red-500 hover:text-red-700 text-xs" onClick={() => deleteCategories(article.id)} style={{ pointerEvents: 'auto' }}>
                                                <Trash2 className="w-3 h-3" /> Delete
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                {categoriesList.length === 0 && (
                                    <div className="px-6 py-4 text-center text-sm text-gray-500">
                                        No Categories found.
                                    </div>

                                )
                                }

                            </div>

                            {/* Desktop Table - Hide on mobile */}
                            <div className="hidden lg:block overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-100">
                                            <th className="px-6 py-4">S NO.</th>
                                            <th className="px-6 py-4">CATEGORY</th>
                                            <th className="px-6 py-4">STATUS</th>
                                            <th className="px-6 py-4">ACTIONS</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {categoriesList.length > 0 && categoriesList.map((article, index) => (
                                            <tr key={article.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4 text-sm font-medium text-gray-800">
                                                    {index + 1}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-600">{article.name}</td>
                                                <td className="px-6 py-4">
                                                    <ActiveStatusBadge status={article.status} />
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <button className="text-indigo-600 hover:text-indigo-800 transition-colors" onClick={() => isEdit(article)} style={{ pointerEvents: 'auto' }}>
                                                            <Edit className="w-4 h-4" />
                                                        </button>
                                                        <button className="text-red-500 hover:text-red-700 transition-colors" onClick={() => deleteCategories(article.id)} style={{ pointerEvents: 'auto' }}>
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {categoriesList.length === 0 && (
                                            <tr>
                                                <td colSpan={4} className="px-6 py-4 text-center text-sm text-gray-500">
                                                    No categories found.
                                                </td>
                                            </tr>
                                        )

                                        }

                                    </tbody>
                                </table>
                            </div>
                        </div>


                    </div>
                )}
                {(activeNav == 'Add Categories' || activeNav == 'Edit Categories') && (
                    <div className="p-4 sm:p-6 lg:p-8">
                        {/* Header */}
                        <header className="mb-6 sm:mb-8">
                            <h1 className="text-xl sm:text-2xl font-semibold text-gray-800"> {activeNav == 'Add Categories' ? 'Add New Categories' : 'Edit Categories'}  </h1>
                        </header>

                        {/* Article Form */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-100">
                            <div className="p-4 sm:p-6 border-b border-gray-100">
                                <h2 className="text-base sm:text-lg font-semibold text-gray-800">Categories Details</h2>
                            </div>
                            <form onSubmit={activeNav == 'Add Categories' ? saveCategories : editCategories}  >
                                <div className="p-4 sm:p-6">
                                    <div className="mb-6">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Categories Name <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Enter a compelling headline..."
                                            value={categoriesPayLoad?.name || ''}
                                            name='name'
                                            onChange={handleCategoriesChange}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors placeholder:text-gray-400"
                                        />
                                    </div>
                                    <div className="mb-6">
                                        <label className="block text-sm font-medium text-gray-700 mb-3">
                                            Status <span className="text-red-500">*</span>
                                        </label>
                                        <div className="flex gap-6">
                                            <label className="flex items-center gap-2 cursor-pointer">
                                                <input
                                                    type="radio"
                                                    value="1"
                                                    name='status'
                                                    checked={categoriesPayLoad?.status === '1'}
                                                    onChange={handleCategoriesChange}
                                                    defaultChecked
                                                    className="w-4 h-4 text-indigo-600 border-gray-300 focus:ring-indigo-500 focus:ring-2"
                                                />
                                                <span className="text-sm text-gray-700">Active</span>
                                            </label>
                                            <label className="flex items-center gap-2 cursor-pointer">
                                                <input
                                                    type="radio"
                                                    name="status"
                                                    value="0"
                                                    checked={categoriesPayLoad?.status === '0'}
                                                    onChange={handleCategoriesChange}
                                                    className="w-4 h-4 text-indigo-600 border-gray-300 focus:ring-indigo-500 focus:ring-2"
                                                />
                                                <span className="text-sm text-gray-700">Inactive</span>
                                            </label>
                                        </div>
                                    </div>

                                    <div className="flex flex-col sm:flex-row gap-3 justify-end">
                                        <button
                                            onClick={() => setActiveNav('Dashboard')}
                                            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors order-2 sm:order-1"
                                        >
                                            Cancel
                                        </button>
                                        <button className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors order-1 sm:order-2">
                                            {activeNav == 'Add Categories' ? 'Create Category' : 'Edit Category'}
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
                {activeNav == 'Users' && (
                    <div className="p-4 sm:p-6 lg:p-8">
                        <header className="mb-6 sm:mb-8">
                            <h1 className="text-xl sm:text-2xl font-semibold text-gray-800">Users</h1>
                        </header>
                        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-8">
                            <p className="text-gray-500 text-center">Users page content goes here</p>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default Layout;