import React, { useEffect } from 'react';
import { useGoogleLogin, TokenResponse } from '@react-oauth/google';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Users, Shield, Zap, Database, ChevronRight, Play } from 'lucide-react';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse: TokenResponse) => {
      console.log('OAuth Success - Access Token received');
      console.log('Token will expire in:', tokenResponse.expires_in, 'seconds');
      
      try {
        // Get user info using the access token
        const userResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
          headers: {
            Authorization: `Bearer ${tokenResponse.access_token}`,
          },
        });
        
        if (!userResponse.ok) {
          throw new Error('Failed to get user info');
        }
        
        const userInfo = await userResponse.json();
        console.log('User Info:', userInfo);
        
        // Create a pseudo JWT for compatibility with our auth context
        const credential = btoa(JSON.stringify({
          email: userInfo.email,
          name: userInfo.name,
          picture: userInfo.picture,
        }));
        
        await login(credential, tokenResponse.access_token);
        navigate('/dashboard');
      } catch (error) {
        console.error('Login failed:', error);
        alert('Login failed. Please try again.');
      }
    },
    onError: (error) => {
      console.error('Login error:', error);
      alert('Login failed. Please check console for details.');
    },
    scope: 'email profile https://www.googleapis.com/auth/admin.directory.user https://www.googleapis.com/auth/admin.directory.orgunit',
  });

  const features = [
    {
      icon: Users,
      title: 'Visualize Your Organization',
      description: 'Interactive org charts with real-time data from Google Workspace',
    },
    {
      icon: Shield,
      title: 'Secure OAuth Integration',
      description: 'Enterprise-grade security with Google OAuth 2.0',
    },
    {
      icon: Zap,
      title: 'Real-time Sync',
      description: 'Automatic synchronization with your Google Workspace directory',
    },
    {
      icon: Database,
      title: 'Multiple Data Sources',
      description: 'Connect Google Workspace, Slack, and other platforms',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center space-x-3 mb-6">
            <div className="p-3 bg-blue-600 rounded-xl">
              <Users size={32} className="text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900">Organization Inspector</h1>
          </div>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Visualize and manage your organization structure with powerful integrations
          </p>
        </div>

        {/* Main Content */}
        <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
          {/* Left Column - Features */}
          <div className="space-y-6">
            <h2 className="text-3xl font-semibold text-gray-900 mb-8">
              Your organization data, beautifully visualized
            </h2>
            
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="flex items-start space-x-4">
                  <div className="flex-shrink-0 p-2 bg-blue-100 rounded-lg">
                    <Icon size={24} className="text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">{feature.title}</h3>
                    <p className="text-gray-600">{feature.description}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column - Login Card */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-semibold text-gray-900 mb-2">Get Started</h3>
              <p className="text-gray-600">Sign in with your Google Workspace account</p>
            </div>

            <div className="space-y-4">
              {/* Google Sign In Button */}
              <button
                onClick={() => handleGoogleLogin()}
                className="w-full flex items-center justify-center space-x-3 px-6 py-3 bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all duration-200"
              >
                <svg width="20" height="20" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span className="font-medium text-gray-700">Sign in with Google</span>
              </button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white text-gray-500">or</span>
                </div>
              </div>

              {/* Demo Mode Button */}
              <Link
                to="/demo"
                className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-200 shadow-md hover:shadow-lg"
              >
                <Play size={20} />
                <span className="font-medium">Try Demo Mode</span>
                <ChevronRight size={16} />
              </Link>
            </div>

            <div className="mt-8 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Note:</strong> You need Google Workspace admin permissions to access organization data. 
                Demo mode provides a preview with sample data.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="text-center py-8 border-t border-gray-200">
          <p className="text-gray-600 mb-4">
            Ready to explore your organization structure?
          </p>
          <div className="flex items-center justify-center space-x-4">
            <Link
              to="/demo"
              className="text-blue-600 hover:text-blue-700 font-medium flex items-center space-x-1"
            >
              <span>View Demo</span>
              <ChevronRight size={16} />
            </Link>
            <span className="text-gray-400">|</span>
            <a
              href="https://console.cloud.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-600 hover:text-gray-800 font-medium"
            >
              Setup Guide
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;