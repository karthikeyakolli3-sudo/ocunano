import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './layout/Layout';
import App from './App';
import { Catalog } from './pages/Catalog';
import { ProductDetail } from './pages/ProductDetail';
import { About } from './pages/About';
import { Contact } from './pages/Contact';
import { EyeCareGuide } from './pages/EyeCareGuide';
import { PrivacyPolicy, TermsOfService, FdaCompliance } from './pages/Legal';
import { Cart } from './pages/Cart';
import { Checkout, OrderSuccess } from './pages/Checkout';
import { Admin } from './pages/Admin';
import { Account } from './pages/Account';
import { ForgotPassword } from './pages/ForgotPassword';
import { ResetPassword } from './pages/ResetPassword';
import { ReviewsPage } from './pages/ReviewsPage';
import { WishlistPage } from './pages/WishlistPage';
import { OrderTracking } from './pages/OrderTracking';
import { VerifyEmail } from './pages/VerifyEmail';

export default function Router() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<App />} />
          <Route path="catalog" element={<Catalog />} />
          <Route path="products/:slug" element={<ProductDetail />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="eye-care-guide" element={<EyeCareGuide />} />
          <Route path="privacy" element={<PrivacyPolicy />} />
          <Route path="terms" element={<TermsOfService />} />
          <Route path="fda-compliance" element={<FdaCompliance />} />
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="order-success/:id" element={<OrderSuccess />} />
          <Route path="admin" element={<Admin />} />
          <Route path="account" element={<Account />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password" element={<ResetPassword />} />
          <Route path="reviews" element={<ReviewsPage />} />
          <Route path="wishlist" element={<WishlistPage />} />
          <Route path="order-tracking" element={<OrderTracking />} />
          <Route path="verify-email" element={<VerifyEmail />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
