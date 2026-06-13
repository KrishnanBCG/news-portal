// Home.tsx
import React, { useState, useEffect } from 'react';
import ArticleModal from './ArticlePage';
import {  Link, useNavigate } from "react-router-dom";
import axios from 'axios';


const Home: React.FC = () => {
  // Data for articles
  const [selectedArticle, setSelectedArticle] = useState<any>(null);

  const [breakingNews, setBreakingNews] = useState<any>([]);
  const [articles, setArticles] = useState<any[]>([]);
  const [currentDateTime, setCurrentDateTime] = useState<string>('');

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const url = import.meta.env.VITE_API_URL;
  // Update current date and time every minute
  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      };
      setCurrentDateTime(now.toLocaleDateString('en-US', options));
    };

    updateDateTime();
    const interval = setInterval(updateDateTime, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  const handleArticleClick = (article: any) => {
    setSelectedArticle(article);
  };

  const handleCloseModal = () => {
    setSelectedArticle(null);
  };

  // const handleLogin = (e: React.FormEvent) => {
  //   e.preventDefault();
  //   if (loginEmail && loginPassword) {
  //     setIsLoggedIn(true);
  //     setUserName(loginEmail.split('@')[0]);
  //     setIsLoginModalOpen(false);
  //     setLoginEmail('');
  //     setLoginPassword('');
  //   }
  // };
  const nav = useNavigate();
  const handleLogout = () => {
    localStorage.clear();
    setIsLoggedIn(false);
    setUserName('');
    nav('/');
  };

  // const articles: any[] = [
  //   {
  //     id: 1,
  //     category: "WORLD AFFAIRS",
  //     title: "Historic Climate Agreement Signed by 195 Nations at Geneva Summit",
  //     author: "Sarah Mitchell",
  //     date: "Mar 2, 2026",
  //     image: "https://placehold.co/600x400/1a202c/ffffff?text=Climate+Summit",
  //     summary: "World leaders gathered in Geneva to sign what experts are calling the most ambitious climate accord in history, pledging net-zero emissions by 2045 across all participating nations.",
  //     content: "In a historic moment for global climate action, representatives from 195 nations gathered at the Palais des Nations in Geneva to sign the most ambitious climate accord in history. The agreement, which has been in negotiations for over three years, commits all signatory nations to achieve net-zero carbon emissions by the year 2045.\n\nKey provisions of the accord include a phased reduction of fossil fuel subsidies, increased funding for renewable energy infrastructure in developing nations, and the establishment of an independent international body to monitor compliance. The agreement also includes binding targets for the reduction of methane emissions, which scientists have identified as a critical short-term lever for slowing global warming.\n\n'This is not just a piece of paper,' said UN Secretary-General during the signing ceremony. 'This is a promise from humanity to future generations that we are committed to protecting our planet.'\n\nThe agreement has been praised by environmental groups worldwide, though some activists argue that the 2045 target does not go far enough. Meanwhile, several oil-producing nations expressed reservations but ultimately signed the accord after securing concessions related to carbon capture technology funding.",
  //     status: "Published",
  //     featured: true
  //   },
  //   {
  //     id: 2,
  //     category: "TECHNOLOGY",
  //     title: "AI Chips Hit New Performance Milestone in Independent Tests",
  //     author: "James Park",
  //     date: "Mar 2, 2026",
  //     image: "https://placehold.co/600x400/1a202c/ffffff?text=AI+Chips",
  //     summary: "Benchmark results show a 3x leap in efficiency compared to previous generation silicon.",
  //     content: "Independent benchmark tests released today reveal that next-generation AI accelerators have achieved unprecedented performance gains, marking a significant milestone in the field of artificial intelligence hardware. The new chips, developed by multiple manufacturers, demonstrated a threefold increase in performance-per-watt compared to the previous generation.\n\nThe tests, conducted by MLPerf, an industry-standard benchmarking organization, evaluated the chips across a range of common AI workloads including natural language processing, computer vision, and recommender systems. In all categories, the new hardware significantly outperformed existing solutions.\n\n'This represents a leap forward that we typically see only once every five to seven years,' said Dr. Emily Chen, lead researcher at the independent testing lab. 'The efficiency gains alone are remarkable, but the raw computational power is what really sets these chips apart.'\n\nIndustry analysts suggest that these advancements could accelerate the development of more sophisticated AI models while reducing the energy costs associated with training large neural networks. Major tech companies have already placed orders for the new chips, with commercial availability expected by Q3 2026.",
  //     status: "Published",
  //     featured: false
  //   },
  //   {
  //     id: 3,
  //     category: "HEALTH",
  //     title: "New Vaccine Trials Show 94% Efficacy Against Emerging Pathogens",
  //     author: "Dr. Lin Wei",
  //     date: "Mar 1, 2026",
  //     image: "https://placehold.co/600x400/1a202c/ffffff?text=Vaccine",
  //     summary: "Phase 3 trials from a coalition of research universities point to a breakthrough treatment timeline.",
  //     content: "A coalition of leading research universities announced today that their novel vaccine platform has demonstrated 94% efficacy against a range of emerging pathogens in Phase 3 clinical trials. The breakthrough technology, which uses a synthetic nanoparticle platform, could dramatically reduce the time required to develop new vaccines.\n\nThe trials, which involved over 30,000 participants across five countries, tested the vaccine's effectiveness against multiple viral strains. Results showed strong immune responses with minimal side effects, marking a significant advancement in vaccine technology.\n\n'This platform represents a paradigm shift in how we approach vaccine development,' said Dr. Sarah Okonkwo, the study's lead author. 'Rather than starting from scratch for each new pathogen, we can adapt this platform quickly and efficiently.'\n\nPublic health officials have expressed cautious optimism, noting that regulatory review and manufacturing scale-up remain significant hurdles. However, if approved, the technology could be deployed against emerging threats within weeks rather than months.",
  //     status: "Draft",
  //     featured: false
  //   },
  //   {
  //     id: 4,
  //     category: "SPORTS",
  //     title: "National Team Qualifies for World Cup Finals",
  //     author: "M. Torres",
  //     date: "Feb 28, 2026",
  //     image: "https://placehold.co/600x400/1a202c/ffffff?text=World+Cup",
  //     summary: "A thrilling performance secured the national team's place in the World Cup finals.",
  //     content: "In a heart-stopping match that kept fans on the edge of their seats until the final whistle, the national team secured their place in the World Cup finals with a dramatic 2-1 victory over their rivals. The win marks the team's first World Cup qualification in twelve years.\n\nCaptain Maria Santos delivered a stunning performance, scoring both goals for her team, including the game-winner in the 88th minute. The stadium erupted as Santos dribbled past three defenders before slotting the ball into the far corner of the net.\n\n'Words cannot describe what this means to us,' said an emotional Santos after the match. 'We've worked so hard for this moment, and to see it pay off in front of our home crowd... it's everything.'\n\nThe team will now advance to the World Cup finals, where they will face the defending champions in the opening match. Fans have already begun making travel plans, with ticket requests flooding the federation's website within minutes of the final whistle.\n\nHead Coach Roberto Martinez praised his team's resilience: 'We faced adversity throughout the qualifying campaign, but this group never stopped believing. This is just the beginning.'",
  //     status: "Published",
  //     featured: false
  //   }
  // ];
  const dateChanger = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const publishedArticles = articles.filter(a => a.status === "Published");
  const featuredArticle = publishedArticles.find(a => a.featured) || publishedArticles[0];
  const otherArticles = publishedArticles.filter(a => a.id !== featuredArticle?.id).slice(0, 3);
  const trendingArticles = publishedArticles.slice(0, 4).map((article) => ({
    id: article.id,
    title: article.title.length > 45 ? article.title.substring(0, 45) + "..." : article.title,
    category: article.category,
    ...article
  }));
  const loadArticlesData = () => {
    axios.get(`${url}/articles/GetAll`)
      .then(res => {
        const data = res?.data?.data ?? [];   // ✅ always an array
        const breaking = data
          .filter((item: any) => item.isBreakingNews)
          .map((item: any) => item.title);

        setBreakingNews(breaking);
        setArticles(data.map((item: any) => ({
          id: item.id,
          category: item.category.name,
          title: item.title,
          author: item.author,
          date: item.updatedDate ? dateChanger(item.updatedDate) : dateChanger(item.createdDate),
          image: item.imgLink,
          summary: item.summary,
          content: item.content,
          status: item.status.name,
          featured: item.isBreakingNews
        })));
      })
      .catch(err => {err });
  };

  useEffect(() => {
    loadArticlesData();
    const raw = localStorage.getItem('userDetails');
    if (!raw) {
      setIsLoggedIn(false);
      setUserName('');
      return;
    }

    const loadedUser = JSON.parse(raw);
    // setuserDetails(loadedUser)
    if (loadedUser?.fullName && loadedUser?.email) {
      setUserName(loadedUser.fullName);
      setIsLoggedIn(true);
    }

  }, [handleCloseModal]);

  // ✅ run once on mount — localStorage is set before this page loads

  return (

    <div className="min-h-screen bg-gray-50 font-sans">
      <style>{`
      @keyframes ticker {
        0%   { transform: translateX(0); }
        100% { transform: translateX(-50%); }
      }
    `}</style>
      {/* Main Container */}
      <div className="max-w-6xl mx-auto px-4 py-8">

        {/* Header with Logo and Date/Time */}
        <div className="border-b-4 border-black mb-6">
          <div className="flex justify-between items-start mb-2">
            <h1 className="text-6xl font-bold tracking-tight text-gray-900">
              <span style={{ color: 'red' }}>GK</span> Press
            </h1>
            {/* Login Button */}
            <div className="flex items-center gap-3">
              {isLoggedIn ? (
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-600">Welcome, {userName}!</span>
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded hover:bg-red-700 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded hover:bg-gray-100 transition-colors"
                >
                  Login
                </Link>
              )}
            </div>
          </div>
          <div className="flex justify-between items-center text-sm text-gray-600 pb-2">
            <span>Est. 2024</span>
            <span>Global News Network</span>
            <span>Vol. CXII No. 42</span>
          </div>
          {/* Current Date and Time */}
          <div className="text-right text-xs text-gray-500 pb-2 border-t border-gray-200 pt-2 mt-1">
            {currentDateTime}
          </div>
        </div>

        {/* Breaking News Banner */}
        {/* Breaking News Ticker */}
        <div style={{ display: 'flex', alignItems: 'center', background: 'var(--color-background-primary)', border: '0.5px solid var(--color-border-tertiary)', borderLeft: '3px solid #dc2626', borderRadius: 'var(--border-radius-md)', overflow: 'hidden', marginBottom: '2rem' }}>
          <span style={{ background: '#dc2626', color: '#fff', fontSize: 11, fontWeight: 500, letterSpacing: '.06em', padding: '10px 14px', whiteSpace: 'nowrap', flexShrink: 0 }}>Breaking</span>
          <div style={{ flex: 1, overflow: 'hidden', padding: '0 12px' }}>
            <div style={{ display: 'flex', whiteSpace: 'nowrap', animation: 'ticker 28s linear infinite' }}>
              {[...breakingNews, ...breakingNews].map((item, i) => (
                <span key={i} style={{ display: 'inline-flex', alignItems: 'center', fontSize: 13, color: 'var(--color-text-primary)', paddingRight: 48 }}>
                  {item}<span style={{ color: '#dc2626', marginLeft: 48, fontSize: 16 }}>◆</span>
                </span>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '0 14px', borderLeft: '0.5px solid var(--color-border-tertiary)' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#dc2626', display: 'inline-block' }}></span>
            <span style={{ fontSize: 11, color: 'var(--color-text-tertiary)' }}>Live</span>
          </div>
        </div>

        {/* Hero Section - Featured Article */}
        <div className="mb-12 pb-6 border-b border-gray-200 flex flex-col gap-8">
          {publishedArticles.length > 0 && publishedArticles.map((article, idx) => (
            <div key={article.id} className="grid md:grid-cols-2 gap-8 pb-6 border-b border-gray-100 last:border-b-0">
              <div className="relative cursor-pointer" onClick={() => handleArticleClick(article)}>
                <img
                  src={article.image || "https://placehold.co/600x400/1a202c/ffffff?text=News"}
                  alt={article.title}
                  className="w-full h-64 object-cover shadow-md rounded-lg"
                />
                {idx === 0 && (
                  <div className="absolute top-4 left-0 bg-red-600 text-white text-xs font-bold px-3 py-1">BREAKING</div>
                )}
              </div>
              <div className="flex flex-col justify-center cursor-pointer" onClick={() => handleArticleClick(article)}>
                <div className="text-sm text-gray-500 mb-2 tracking-wider">{article.category}</div>
                <h2 className="text-3xl font-bold text-gray-900 mb-4 leading-tight">{article.title}</h2>
                <p className="text-gray-700 mb-4 leading-relaxed">{article.summary}</p>
                <div className="flex items-center text-sm text-gray-500">
                  <span>{article.author}</span>
                  <span className="mx-2">•</span>
                  <span>{article.date}</span>
                </div>
              </div>
            </div>
          ))}
          {publishedArticles.length === 0 &&
            <div className="text-center py-16 text-gray-400">
              <p className="text-lg font-medium">No articles available</p>
              <p className="text-sm mt-1">Check back later for the latest news.</p>
            </div>
          }
        </div>

        {/* Trending Now Section */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-8 w-1 bg-red-600"></div>
            <h3 className="text-2xl font-bold text-gray-900">TRENDING NOW</h3>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {trendingArticles.map((item, idx) => (
              <div
                key={item.id}
                className="flex items-center gap-4 p-3 bg-white shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => handleArticleClick(item)}
              >
                <div className="text-3xl font-bold text-gray-300 w-12 text-right">0{idx + 1}</div>
                <div>
                  <div className="text-xs text-gray-500 mb-1">{item.category}</div>
                  <div className="font-medium text-gray-800">{item.title}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Latest News Grid */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-8 w-1 bg-red-600"></div>
            <h3 className="text-2xl font-bold text-gray-900">LATEST</h3>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {otherArticles.map((article) => (
              <div
                key={article.id}
                className="bg-white shadow-sm hover:shadow-md transition-shadow rounded-lg overflow-hidden flex flex-col md:flex-row cursor-pointer"
                onClick={() => handleArticleClick(article)}
              >
                <div className="md:w-2/5">
                  <img
                    src={article.image}
                    alt={article.title}
                    className="w-full h-48 md:h-full object-cover"
                  />
                </div>
                <div className="p-5 md:w-3/5">
                  <div className="text-xs font-bold text-red-600 mb-2 tracking-wider">{article.category}</div>
                  <h4 className="text-xl font-bold text-gray-900 mb-2 leading-tight">{article.title}</h4>
                  <p className="text-gray-600 text-sm mb-3">{article.summary.substring(0, 120)}...</p>
                  <div className="flex items-center text-xs text-gray-400">
                    <span>{article.author}</span>
                    <span className="mx-2">•</span>
                    <span>{article.date}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer with Date/Time */}
        <footer className="border-t border-gray-200 pt-8 mt-8 text-center text-sm text-gray-500">
          {/* <div className="flex flex-wrap justify-center gap-6 mb-4">
            <a href="#" className="hover:text-gray-900">Home</a>
            <a href="#" className="hover:text-gray-900">World</a>
            <a href="#" className="hover:text-gray-900">Politics</a>
            <a href="#" className="hover:text-gray-900">Business</a>
            <a href="#" className="hover:text-gray-900">Technology</a>
            <a href="#" className="hover:text-gray-900">Health</a>
            <a href="#" className="hover:text-gray-900">Sports</a>
          </div> */}
          <p className="mb-2">{currentDateTime}</p>
          <p>© 2026 GK Press · All Rights Reserved · Privacy Policy · Terms of Service</p>
        </footer>
      </div>


      <ArticleModal article={selectedArticle}  onClose={handleCloseModal} />
    </div>
  );
};

export default Home;