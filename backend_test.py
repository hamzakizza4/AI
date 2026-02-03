import requests
import sys
import json
from datetime import datetime

class IslamicAppAPITester:
    def __init__(self, base_url="https://faith-companion-111.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
        
        result = {
            "test_name": name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        
        status = "✅ PASSED" if success else "❌ FAILED"
        print(f"{status} - {name}")
        if details:
            print(f"   Details: {details}")

    def test_root_endpoint(self):
        """Test API root endpoint"""
        try:
            response = requests.get(f"{self.api_url}/", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", Response: {data.get('message', 'No message')}"
            self.log_test("API Root Endpoint", success, details)
            return success
        except Exception as e:
            self.log_test("API Root Endpoint", False, f"Error: {str(e)}")
            return False

    def test_prayer_times(self):
        """Test prayer times endpoint"""
        try:
            payload = {
                "city": "Makkah",
                "country": "Saudi Arabia",
                "method": 2
            }
            response = requests.post(f"{self.api_url}/prayer-times", json=payload, timeout=15)
            success = response.status_code == 200
            
            if success:
                data = response.json()
                required_fields = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha', 'date', 'hijri_date']
                missing_fields = [field for field in required_fields if field not in data]
                
                if missing_fields:
                    success = False
                    details = f"Missing fields: {missing_fields}"
                else:
                    details = f"All prayer times received for {payload['city']}"
            else:
                details = f"Status: {response.status_code}, Response: {response.text[:200]}"
            
            self.log_test("Prayer Times API", success, details)
            return success, data if success else None
        except Exception as e:
            self.log_test("Prayer Times API", False, f"Error: {str(e)}")
            return False, None

    def test_qibla_direction(self):
        """Test Qibla direction calculation"""
        try:
            # Test with Makkah coordinates (should be close to 0 degrees)
            payload = {
                "latitude": 21.4225,
                "longitude": 39.8262
            }
            response = requests.post(f"{self.api_url}/qibla", json=payload, timeout=10)
            success = response.status_code == 200
            
            if success:
                data = response.json()
                required_fields = ['direction', 'latitude', 'longitude']
                missing_fields = [field for field in required_fields if field not in data]
                
                if missing_fields:
                    success = False
                    details = f"Missing fields: {missing_fields}"
                else:
                    direction = data['direction']
                    details = f"Qibla direction: {direction}° from Makkah"
            else:
                details = f"Status: {response.status_code}, Response: {response.text[:200]}"
            
            self.log_test("Qibla Direction API", success, details)
            return success
        except Exception as e:
            self.log_test("Qibla Direction API", False, f"Error: {str(e)}")
            return False

    def test_quran_chapters(self):
        """Test Quran chapters endpoint"""
        try:
            response = requests.get(f"{self.api_url}/quran/chapters", timeout=15)
            success = response.status_code == 200
            
            if success:
                data = response.json()
                if 'chapters' in data and len(data['chapters']) > 0:
                    chapter_count = len(data['chapters'])
                    details = f"Retrieved {chapter_count} chapters"
                    # Check if we have all 114 chapters
                    if chapter_count != 114:
                        details += f" (Expected 114 chapters)"
                else:
                    success = False
                    details = "No chapters found in response"
            else:
                details = f"Status: {response.status_code}, Response: {response.text[:200]}"
            
            self.log_test("Quran Chapters API", success, details)
            return success, data if success else None
        except Exception as e:
            self.log_test("Quran Chapters API", False, f"Error: {str(e)}")
            return False, None

    def test_quran_verses(self):
        """Test Quran verses endpoint"""
        try:
            # Test with Al-Fatiha (Chapter 1)
            chapter_id = 1
            response = requests.get(f"{self.api_url}/quran/verses/{chapter_id}", timeout=15)
            success = response.status_code == 200
            
            if success:
                data = response.json()
                if 'verses' in data and len(data['verses']) > 0:
                    verse_count = len(data['verses'])
                    details = f"Retrieved {verse_count} verses for Chapter {chapter_id}"
                    
                    # Check if verses have required fields
                    first_verse = data['verses'][0]
                    required_fields = ['verse_number', 'text_uthmani']
                    missing_fields = [field for field in required_fields if field not in first_verse]
                    
                    if missing_fields:
                        success = False
                        details += f", Missing fields in verses: {missing_fields}"
                else:
                    success = False
                    details = "No verses found in response"
            else:
                details = f"Status: {response.status_code}, Response: {response.text[:200]}"
            
            self.log_test("Quran Verses API", success, details)
            return success
        except Exception as e:
            self.log_test("Quran Verses API", False, f"Error: {str(e)}")
            return False

    def test_hadith(self):
        """Test random Hadith endpoint"""
        try:
            response = requests.get(f"{self.api_url}/hadith", timeout=15)
            success = response.status_code == 200
            
            if success:
                data = response.json()
                if 'data' in data:
                    hadith_data = data['data']
                    required_fields = ['hadith_english', 'header', 'refno']
                    missing_fields = [field for field in required_fields if field not in hadith_data]
                    
                    if missing_fields:
                        success = False
                        details = f"Missing fields in hadith: {missing_fields}"
                    else:
                        details = f"Hadith retrieved from {hadith_data.get('header', 'Unknown source')}"
                else:
                    success = False
                    details = "No hadith data found in response"
            else:
                details = f"Status: {response.status_code}, Response: {response.text[:200]}"
            
            self.log_test("Random Hadith API", success, details)
            return success
        except Exception as e:
            self.log_test("Random Hadith API", False, f"Error: {str(e)}")
            return False

    def test_tasbih_operations(self):
        """Test Tasbih counter operations"""
        try:
            # Test saving a tasbih count
            payload = {
                "count": 33,
                "dhikr_type": "SubhanAllah"
            }
            response = requests.post(f"{self.api_url}/tasbih", json=payload, timeout=10)
            save_success = response.status_code == 200
            
            if save_success:
                saved_data = response.json()
                tasbih_id = saved_data.get('id')
                details = f"Saved tasbih count: {payload['count']} {payload['dhikr_type']}"
            else:
                details = f"Save failed - Status: {response.status_code}"
            
            self.log_test("Tasbih Save Operation", save_success, details)
            
            # Test retrieving tasbih history
            response = requests.get(f"{self.api_url}/tasbih/history?limit=10", timeout=10)
            history_success = response.status_code == 200
            
            if history_success:
                history_data = response.json()
                count = len(history_data) if isinstance(history_data, list) else 0
                details = f"Retrieved {count} tasbih history records"
            else:
                details = f"History retrieval failed - Status: {response.status_code}"
            
            self.log_test("Tasbih History Retrieval", history_success, details)
            
            return save_success and history_success
        except Exception as e:
            self.log_test("Tasbih Operations", False, f"Error: {str(e)}")
            return False

    def test_bookmark_operations(self):
        """Test bookmark operations"""
        try:
            # Test creating a bookmark
            payload = {
                "surah_number": 1,
                "verse_number": 1,
                "surah_name": "Al-Fatiha"
            }
            response = requests.post(f"{self.api_url}/bookmarks", json=payload, timeout=10)
            create_success = response.status_code == 200
            bookmark_id = None
            
            if create_success:
                bookmark_data = response.json()
                bookmark_id = bookmark_data.get('id')
                details = f"Created bookmark for {payload['surah_name']} verse {payload['verse_number']}"
            else:
                details = f"Create failed - Status: {response.status_code}"
            
            self.log_test("Bookmark Creation", create_success, details)
            
            # Test retrieving bookmarks
            response = requests.get(f"{self.api_url}/bookmarks", timeout=10)
            get_success = response.status_code == 200
            
            if get_success:
                bookmarks = response.json()
                count = len(bookmarks) if isinstance(bookmarks, list) else 0
                details = f"Retrieved {count} bookmarks"
            else:
                details = f"Retrieval failed - Status: {response.status_code}"
            
            self.log_test("Bookmark Retrieval", get_success, details)
            
            # Test deleting bookmark if we created one
            delete_success = True
            if create_success and bookmark_id:
                response = requests.delete(f"{self.api_url}/bookmarks/{bookmark_id}", timeout=10)
                delete_success = response.status_code == 200
                
                if delete_success:
                    details = f"Successfully deleted bookmark {bookmark_id}"
                else:
                    details = f"Delete failed - Status: {response.status_code}"
                
                self.log_test("Bookmark Deletion", delete_success, details)
            
            return create_success and get_success and delete_success
        except Exception as e:
            self.log_test("Bookmark Operations", False, f"Error: {str(e)}")
            return False

    def run_all_tests(self):
        """Run all API tests"""
        print("🕌 Starting Islamic App API Testing...")
        print(f"Testing against: {self.base_url}")
        print("=" * 50)
        
        # Test basic connectivity first
        if not self.test_root_endpoint():
            print("❌ API is not accessible. Stopping tests.")
            return False
        
        # Test all endpoints
        self.test_prayer_times()
        self.test_qibla_direction()
        self.test_quran_chapters()
        self.test_quran_verses()
        self.test_hadith()
        self.test_tasbih_operations()
        self.test_bookmark_operations()
        
        # Print summary
        print("\n" + "=" * 50)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        success_rate = (self.tests_passed / self.tests_run) * 100 if self.tests_run > 0 else 0
        print(f"📈 Success Rate: {success_rate:.1f}%")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return True
        else:
            print("⚠️  Some tests failed. Check details above.")
            return False

def main():
    tester = IslamicAppAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())