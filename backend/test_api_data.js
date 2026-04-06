import axios from 'axios';

const testData = async () => {
    try {
        const userId = 1; // Assuming user ID 1 for testing
        const response = await axios.get(`http://localhost:5000/api/recommendations/performance-metrics/${userId}`);
        console.log('Performance Metrics Data:', JSON.stringify(response.data.data, null, 2));
        
        const recsResponse = await axios.get(`http://localhost:5000/api/recommendations/user/${userId}`);
        console.log('Recommendations Data:', JSON.stringify(recsResponse.data.data, null, 2));
    } catch (error) {
        console.error('Error fetching data:', error.message);
    }
};

testData();
