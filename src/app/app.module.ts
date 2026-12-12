import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';

import { NavbarComponent } from './components/navbar/navbar.component';
import { WelcomeComponent } from './welcome/welcome.component';
import { PagenotfoundComponent } from './pagenotfound/pagenotfound.component';
import { SubnavbarComponent } from './components/subnavbar/subnavbar.component';
import { BannerComponent } from './welcome/banner/banner.component';
import { BaritemsComponent } from './welcome/baritems/baritems.component';
import { WeeklytopComponent } from './welcome/weeklytop/weeklytop.component';
import { CreditoffersComponent } from './welcome/creditoffers/creditoffers.component';
import { NewproductsComponent } from './welcome/newproducts/newproducts.component';
import { ReviewsComponent } from './welcome/reviews/reviews.component';
import { LocationsComponent } from './welcome/locations/locations.component';
import { FooterComponent } from './components/footer/footer.component';
import { ProductListComponent } from './product-list/product-list.component';
import { ProductDetailsComponent } from './product-details/product-details.component';
import { SignatureComponent } from './signature/signature.component';
import { AboutusComponent } from './aboutus/aboutus.component';
import { GalleryComponent } from './gallery/gallery.component';
import { GalleryratingComponent } from './gallery/galleryrating/galleryrating.component';
import { GalleryitemsComponent } from './gallery/galleryitems/galleryitems.component';
import { Banner1Component } from './signature/banner1/banner1.component';
import { MatteesComponent } from './signature/mattees/mattees.component';
import { SofaSectionComponent } from './signature/sofa-section/sofa-section.component';
import { TypesComponent } from './signature/types/types.component';
import { PillowSectionComponent } from './signature/pillow-section/pillow-section.component';
import { Banner3Component } from './aboutus/banner3/banner3.component';
import { DecorateComponent } from './aboutus/decorate/decorate.component';
import { FaqComponent } from './aboutus/faq/faq.component';
import { ChoicesComponent } from './aboutus/choices/choices.component';
import { CartComponent } from './cart/cart.component';
import { OrdersComponent } from './orders/orders.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { LoginComponent } from './login/login.component';
import { RegisterComponent } from './register/register.component';
import { ProfileComponent } from './profile/profile.component';
import { PreloaderComponent } from './preloader/preloader.component';
import { AuthGuard } from './auth.guard';

@NgModule({
  declarations: [
    AppComponent,
    NavbarComponent,
    WelcomeComponent,
    PagenotfoundComponent,
    SubnavbarComponent,
    BannerComponent,
    BaritemsComponent,
    WeeklytopComponent,
    CreditoffersComponent,
    NewproductsComponent,
    ReviewsComponent,
    LocationsComponent,
    FooterComponent,
    ProductListComponent,
    ProductDetailsComponent,
    SignatureComponent,
    AboutusComponent,
    GalleryComponent,
    GalleryratingComponent,
    GalleryitemsComponent,
    Banner1Component,
    MatteesComponent,
    SofaSectionComponent,
    TypesComponent,
    PillowSectionComponent,
    Banner3Component,
    DecorateComponent,
    FaqComponent,
    ChoicesComponent,
    CartComponent,
    OrdersComponent,
    DashboardComponent,
    LoginComponent,
    RegisterComponent,
    ProfileComponent,
    PreloaderComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    DragDropModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule
  ],
  providers: [AuthGuard],
  bootstrap: [AppComponent]
})
export class AppModule { }
